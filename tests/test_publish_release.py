from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import call, patch

from tools.publish_release import GitHub, asset_identity, download_heading, publish


OLD, BUILD, DOCS, NEWER = (digit * 40 for digit in "1234")
LEGACY = "modpack-neoforge-1.21.1.mrpack"
OLD_PACK = "realms-beyond-20261213-0832868-49117250272.1.mrpack"
OLD_SERVER = "realms-beyond-server-20261213-0832868-49117250272.1.zip"
VERSION = f"20261223-{BUILD[:7]}"
CLIENT = f"realms-beyond-{VERSION}"
SERVER = f"realms-beyond-server-{VERSION}"


class FakeGitHub(GitHub):
    def __init__(self, repository="owner/pack"):
        super().__init__(repository)
        self.head = BUILD
        self.tag_commit = BUILD
        self.current = {"id": 1, "draft": False, "body": "legacy notes"}
        self.files = {name: {"state": "uploaded"} for name in ("original.jar", LEGACY)}
        self.events = []
        self.unavailable = None
        self.fail_upload = None
        self.fail_edit = False
        self.fail_delete = None

    def api(self, endpoint, *, method="GET", data=None, paginate=False):
        path = endpoint.removeprefix(self.repo)
        if path == "/git/ref/heads/main":
            return {"object": {"sha": self.head}}
        if path == "/git/ref/tags/latest":
            self.events.append("migration baseline")
            return {"object": {"sha": OLD, "type": "commit"}}
        if path == "/git/ref/tags/v1":
            return {"object": {"sha": self.tag_commit, "type": "commit"}}
        if path == "/git/matching-refs/tags/latest":
            return []
        if path.startswith("/compare/"):
            base, head = path.removeprefix("/compare/").split("...")
            return {"status": "identical" if base == head else "ahead" if base < head else "behind"}
        if path == "/releases" and method == "POST":
            self.events.append("draft")
            self.current = {"id": 1, "draft": data["draft"], "body": None}
            return self.current
        if path == "/releases/1" and method == "PATCH":
            self.events.append("pointer")
            if self.fail_edit:
                raise RuntimeError("pointer write failed")
            self.current.update(data)
            return self.current
        if path.startswith("/releases/assets/") and method == "DELETE":
            asset_id = int(path.split("/")[-1])
            name = next(name for name, asset in self.files.items() if asset.get("id") == asset_id)
            self.events.append(f"delete {name}")
            if name == self.fail_delete:
                raise RuntimeError("cleanup interrupted")
            del self.files[name]
            return None
        raise AssertionError((method, endpoint))

    def release(self, tag):
        return self.current

    def assets(self, release):
        return self.files.copy()

    def upload(self, release, path, name):
        self.events.append(f"upload {name}")
        if name == self.fail_upload:
            self.files[name] = {"state": "starter", "size": 0, "id": 55}
            raise RuntimeError("upload interrupted")
        digest, size = asset_identity(path)
        self.files[name] = {"state": "uploaded", "digest": digest, "size": size}

    def wait_for_download_cache(self):
        self.events.append("wait")

    def check_public(self, tag, name, size):
        self.events.append(f"verify {name}")
        if name == self.unavailable:
            raise ValueError("public download failed")


class ReleaseFixture(unittest.TestCase):
    def setUp(self):
        self.enterContext(patch.dict("os.environ", RB_KEEP_OLD_PACKS="0"))
        temporary = TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.dist = Path(temporary.name)
        (self.dist / f"{self.client}.mrpack").write_bytes(b"client")
        (self.dist / f"{self.server}.zip").write_bytes(b"server")
        (self.dist / "new.jar").write_bytes(b"patch")
        (self.dist / "RELEASE_NOTES.md").write_text(f"Use `{self.client}.mrpack` or `{self.server}.zip`.")
        self.github = FakeGitHub()


class PublishTest(ReleaseFixture):
    client, server = CLIENT, SERVER

    def setUp(self):
        super().setUp()
        self.enterContext(patch("tools.build_release.git", side_effect=lambda *args: f"20261223-{args[-1]}"))

    def publish(self, commit=BUILD, attempt="1.1"):
        publish(self.github, "latest", commit, attempt, self.dist)

    @patch("tools.publish_release.time.sleep")
    def test_download_cache_grace_period(self, sleep):
        GitHub("owner/pack").wait_for_download_cache()
        sleep.assert_called_once_with(125)

    def test_prunes_only_old_pack_ids_after_publication(self):
        keep = [LEGACY, "original.jar", "modpack-neoforge-1.21.1-zh_cn-0d147a0125ff.zip",
                "realms-beyond-v2-1.1.mrpack", "realms-beyond-server-v2-1.1.zip",
                "realms-beyond-20261212-123abcdef.mrpack", f"modpack-neoforge-1.21.1-20261212-{OLD}1.mrpack",
                "modpack-neoforge-1.21.1-server-20261212-123abc.zip", "modpack-neoforge-1.21.1-v2-1.1.mrpack",
                "realms-beyond-20261301-123abcd.mrpack", "other-20261212-33c2fb6.mrpack",
                "realms-beyond-20261212-33c2fb6.zip", "realms-beyond-server-20261212-33c2fb6.jar"]
        remove = [OLD_PACK, "modpack-neoforge-1.21.1-server-20261212-33c2fb6.zip",
                  f"modpack-neoforge-1.21.1-20261212-{OLD}.mrpack"]
        for i, name in enumerate(keep + remove + [OLD_SERVER], 1):
            self.github.files[name] = {"id": i, "state": "uploaded"}
        added = "realms-beyond-20261217-abcdef0-99.1.mrpack"
        wait = self.github.wait_for_download_cache

        def concurrent_edit():
            wait()
            self.github.files[added] = {"id": 80, "state": "uploaded"}
            self.github.files[OLD_SERVER] = {"id": 81, "state": "uploaded"}

        with patch.object(self.github, "wait_for_download_cache", concurrent_edit):
            self.publish()
        switches = self.github.events[self.github.events.index("pointer"):]
        self.assertEqual(switches, ["pointer", "wait", f"verify {CLIENT}-1.1.mrpack", f"verify {SERVER}-1.1.zip",
                                    *(f"delete {name}" for name in remove)])
        self.assertEqual(set(self.github.files), {*keep, added, OLD_SERVER, f"{CLIENT}-1.1.mrpack", f"{SERVER}-1.1.zip"})

    def test_download_lost_during_cache_wait_preserves_both_old_packs(self):
        self.github.files[OLD_PACK] = {"id": 71, "state": "uploaded"}
        self.github.files[OLD_SERVER] = {"id": 72, "state": "uploaded"}

        def outage():
            self.github.unavailable = f"{SERVER}-1.1.zip"

        with patch.object(self.github, "wait_for_download_cache", outage), self.assertRaisesRegex(ValueError, "public download"):
            self.publish()
        self.assertIn("pointer", self.github.events)
        self.assertIn(OLD_PACK, self.github.files)
        self.assertIn(OLD_SERVER, self.github.files)
        self.github.unavailable = None
        self.github.events.clear()
        self.publish(attempt="1.2")
        checks = [f"verify {CLIENT}-1.1.mrpack", f"verify {SERVER}-1.1.zip"]
        self.assertEqual(self.github.events, [*checks, "wait", *checks, f"delete {OLD_PACK}", f"delete {OLD_SERVER}"])

    def test_retry_after_migration_hold_and_partial_cleanup(self):
        self.github.files[OLD_PACK] = {"id": 71, "state": "uploaded"}
        self.github.files[OLD_SERVER] = {"id": 72, "state": "uploaded"}
        with patch.dict("os.environ", RB_KEEP_OLD_PACKS="1"):
            self.publish()
        self.assertNotIn("wait", self.github.events)
        self.assertIn(OLD_PACK, self.github.files)
        self.github.fail_delete = OLD_SERVER
        with self.assertRaisesRegex(RuntimeError, "cleanup interrupted"):
            self.publish(attempt="1.2")
        self.assertNotIn(OLD_PACK, self.github.files)
        self.github.fail_delete = None
        self.github.events.clear()
        self.publish(attempt="1.3")
        checks = [f"verify {CLIENT}-1.1.mrpack", f"verify {SERVER}-1.1.zip"]
        self.assertEqual(self.github.events, [*checks, "wait", *checks, f"delete {OLD_SERVER}"])

    def test_cleanup_rechecks_actual_pointer_heading_and_record(self):
        for before, after in ((BUILD, NEWER), (f"{CLIENT}-1.1", f"{CLIENT}-2.2"),
                              ("下载服务端", "other"), ("sha256:", "changed:")):
            with self.subTest(before=before):
                self.github = FakeGitHub()
                self.github.files[OLD_PACK] = {"id": 71, "state": "uploaded"}
                initial = self.github.current.copy()

                def reread(tag):
                    if "pointer" not in self.github.events:
                        return initial
                    self.assertIn("wait", self.github.events)
                    return dict(initial, body=self.github.current["body"].replace(before, after, 1))

                with patch.object(self.github, "release", reread), self.assertRaisesRegex(ValueError, "cleanup"):
                    self.publish()
                self.assertIn(OLD_PACK, self.github.files)

    def test_legacy_pointer_verifies_same_commit_then_advances_and_prunes_old_pair(self):
        self.github = FakeGitHub("p33333333333333l/realms-beyond")
        legacy = GitHub("p33333333333333l/modpack-neoforge-1.21.1")
        client = "modpack-neoforge-1.21.1-20261223-111111111-9.1.mrpack"
        server = "modpack-neoforge-1.21.1-server-20261223-111111111-9.1.zip"
        heading = download_heading(legacy, "latest", client, server)
        body = f"<!-- wanzi-pack-release: {OLD} {client} -->\n\n{heading}"
        self.github.current["body"] = body
        for i, name in enumerate((client, server), 1):
            self.github.files[name] = {"state": "uploaded", "size": 42, "id": i}
        self.publish(commit=OLD)
        self.assertEqual(self.github.events, [f"verify {client}", f"verify {server}"])
        self.assertEqual(self.github.current["body"], body)
        self.github.events.clear()
        self.publish()
        self.assertNotIn("migration baseline", self.github.events)
        self.assertEqual(self.github.events[-6:], ["pointer", "wait", f"verify {CLIENT}-1.1.mrpack",
                                                  f"verify {SERVER}-1.1.zip", f"delete {client}", f"delete {server}"])
        self.assertIn(f"/realms-beyond/releases/download/latest/{CLIENT}-1.1.mrpack", self.github.current["body"])
        for name in (client, server):
            self.assertNotIn(name, self.github.files)

    def test_legacy_links_for_a_different_commit_do_not_block_repair(self):
        client = "modpack-neoforge-1.21.1-20261223-1111111-9.1.mrpack"
        server = "modpack-neoforge-1.21.1-server-20261223-1111111-9.1.zip"
        heading = download_heading(self.github, "latest", client, server)
        self.github.current["body"] = f"<!-- wanzi-pack-release: {BUILD} {client} -->\n\n{heading}"
        for name in (client, server):
            self.github.files[name] = {"state": "uploaded", "size": 42}
        self.publish()
        self.assertIn(f"{CLIENT}-1.1.mrpack", self.github.current["body"])

    def test_mismatched_server_version_is_rejected_before_upload(self):
        (self.dist / f"{SERVER}.zip").rename(self.dist / "realms-beyond-server-v2.zip")
        with self.assertRaisesRegex(ValueError, "matching realms-beyond"):
            self.publish()
        self.assertEqual(self.github.events, ["migration baseline"])

    def test_updates_pointer_after_public_checks_and_links_selected_assets(self):
        self.github.head = DOCS
        self.publish()
        self.assertNotIn("wait", self.github.events)
        self.assertEqual(self.github.events[-1], "pointer")
        self.assertIn(f"verify {CLIENT}-1.1.mrpack", self.github.events)
        self.assertIn(f"verify {SERVER}-1.1.zip", self.github.events)
        body = self.github.current["body"]
        self.assertTrue(body.startswith(f"<!-- wanzi-pack-release: {BUILD} {CLIENT}-1.1.mrpack -->"))
        self.assertIn(f"[下载客户端 `{CLIENT}-1.1.mrpack`](https://github.com/owner/pack/releases/download/latest/{CLIENT}-1.1.mrpack)", body)
        self.assertIn(f"[下载服务端 `{SERVER}-1.1.zip`](https://github.com/owner/pack/releases/download/latest/{SERVER}-1.1.zip)", body)
        self.assertIn("original.jar", self.github.files)
        self.assertIn(LEGACY, self.github.files)

    def test_retry_repairs_empty_starter_pack_after_upload_interruption(self):
        name = f"{SERVER}-1.1.zip"
        self.github.fail_upload = name
        with self.assertRaisesRegex(RuntimeError, "upload interrupted"):
            self.publish()
        self.assertEqual(self.github.current["body"], "legacy notes")
        self.github.fail_upload = None
        self.publish()
        self.assertIn(f"delete {name}", self.github.events)
        self.assertEqual(self.github.files[name]["state"], "uploaded")
        self.assertEqual(self.github.events[-1], "pointer")

    def test_second_upload_failure_leaves_previous_pointer_and_client_intact(self):
        old_client = "modpack-neoforge-1.21.1-old.mrpack"
        old_body = f"<!-- wanzi-pack-release: {OLD} {old_client} -->"
        self.github.current["body"] = old_body
        self.github.files[old_client] = {"state": "uploaded"}
        self.github.fail_upload = f"{SERVER}-1.1.zip"
        with self.assertRaisesRegex(RuntimeError, "upload interrupted"):
            self.publish()
        self.assertEqual(self.github.events, [f"upload {CLIENT}-1.1.mrpack", f"upload {SERVER}-1.1.zip"])
        self.assertEqual(self.github.current["body"], old_body)
        self.assertEqual(self.github.files[old_client]["state"], "uploaded")

    def test_failed_verification_or_pointer_write_preserves_selection_and_can_retry(self):
        self.github.files[OLD_PACK] = {"id": 71, "state": "uploaded"}
        self.github.unavailable = f"{SERVER}-1.1.zip"
        with self.assertRaisesRegex(ValueError, "public download failed"):
            self.publish()
        self.assertNotIn("pointer", self.github.events)
        self.assertEqual(self.github.current["body"], "legacy notes")
        self.github.unavailable = None
        self.github.fail_edit = True
        with self.assertRaisesRegex(RuntimeError, "pointer write failed"):
            self.publish(attempt="1.2")
        self.assertEqual(self.github.current["body"], "legacy notes")
        self.github.fail_edit = False
        self.assertIn(OLD_PACK, self.github.files)
        (self.dist / f"{CLIENT}.mrpack").write_bytes(b"client rebuilt with a different timestamp")
        self.publish(attempt="1.3")
        self.assertIn(f"{CLIENT}-1.3.mrpack", self.github.current["body"])
        self.github.events.clear()
        (self.dist / f"{CLIENT}.mrpack").write_bytes(b"another rebuild")
        self.publish(attempt="1.4")
        self.assertEqual(self.github.events, [f"verify {CLIENT}-1.3.mrpack", f"verify {SERVER}-1.3.zip"])

    def test_same_commit_republishes_missing_selected_attachments(self):
        for missing in (f"{CLIENT}-1.1.mrpack", f"{SERVER}-1.1.zip"):
            with self.subTest(missing=missing):
                self.github = FakeGitHub()
                self.publish()
                del self.github.files[missing]
                self.github.events.clear()
                self.publish(attempt="1.2")
                self.assertEqual(self.github.events[-3:], [f"verify {CLIENT}-1.2.mrpack",
                                 f"verify {SERVER}-1.2.zip", "pointer"])
                self.assertIn(f"{CLIENT}-1.2.mrpack", self.github.current["body"])

    def test_same_commit_republishes_mismatched_version_or_attempt(self):
        for wrong in ("realms-beyond-server-v2-1.1.zip", f"{SERVER}-9.1.zip"):
            with self.subTest(wrong=wrong):
                self.github = FakeGitHub()
                self.publish()
                body = self.github.current["body"]
                self.github.current["body"] = body.replace(f"{SERVER}-1.1.zip", wrong)
                self.github.files[wrong] = self.github.files[f"{SERVER}-1.1.zip"].copy()
                self.github.events.clear()
                self.publish(attempt="1.2")
                self.assertEqual(self.github.events[-1], "pointer")
                self.assertEqual(self.github.current["body"], body.replace("-1.1.", "-1.2."))

    def test_same_commit_republishes_when_both_links_point_at_another_build(self):
        for wrong in ("v2-1.1", f"{VERSION}-not-a-run"):
            with self.subTest(wrong=wrong):
                self.github = FakeGitHub()
                self.publish()
                body = self.github.current["body"]
                self.github.current["body"] = body.replace(f"{VERSION}-1.1", wrong)
                for name in (f"{CLIENT}-1.1.mrpack", f"{SERVER}-1.1.zip"):
                    self.github.files[name.replace(f"{VERSION}-1.1", wrong)] = self.github.files[name].copy()
                self.github.events.clear()
                self.publish(attempt="1.2")
                self.assertEqual(self.github.events[-1], "pointer")
                self.assertEqual(self.github.current["body"], body.replace("-1.1.", "-1.2."))

    def test_same_commit_repairs_changed_archives_without_replacing_old_files(self):
        for name, field, value in ((f"{CLIENT}-1.1.mrpack", "digest", "sha256:" + "0" * 64),
                                   (f"{SERVER}-1.1.zip", "size", 1)):
            with self.subTest(name=name):
                self.github = FakeGitHub()
                self.publish()
                self.github.files[name][field] = value
                self.github.events.clear()
                self.publish(attempt="1.2")
                self.assertEqual(self.github.events[-1], "pointer")
                self.assertIn(f"{CLIENT}-1.2.mrpack", self.github.current["body"])
                self.assertEqual(self.github.files[name][field], value)

    def test_same_commit_rejects_unavailable_download_and_ignores_changed_patch(self):
        self.publish()
        self.github.events.clear()
        self.github.unavailable = f"{SERVER}-1.1.zip"
        with self.assertRaisesRegex(ValueError, "public download failed"):
            self.publish(attempt="1.2")
        self.assertNotIn("pointer", self.github.events)
        self.github.events.clear()
        self.github.unavailable = None
        self.github.files["new.jar"] = {"state": "uploaded", "digest": "sha256:bad"}
        self.publish(attempt="1.3")
        self.assertEqual(self.github.events, [f"verify {CLIENT}-1.1.mrpack", f"verify {SERVER}-1.1.zip"])

    def test_old_build_cannot_publish_after_marker_and_never_reads_frozen_tag(self):
        self.github.head = NEWER
        self.github.current["body"] = f"<!-- wanzi-pack-release: {DOCS} {CLIENT}-0.1.mrpack -->"
        self.publish()
        self.assertEqual(self.github.events, [])

    def test_first_migration_rejects_build_older_than_legacy_tag(self):
        self.publish(commit="0" * 40)
        self.assertEqual(self.github.events, ["migration baseline"])
        self.assertEqual(self.github.current["body"], "legacy notes")

    def test_commit_removed_from_main_cannot_stage_assets(self):
        self.github.head = OLD
        self.publish()
        self.assertEqual(self.github.events, [])

    def test_initial_draft_checks_public_downloads_after_publication(self):
        self.github.current = None
        self.publish()
        self.assertEqual(self.github.events[0], "draft")
        self.assertEqual(self.github.events[-3:], ["pointer", f"verify {CLIENT}-1.1.mrpack",
                                                 f"verify {SERVER}-1.1.zip"])
        self.assertFalse(self.github.current["draft"])
        self.assertEqual(self.github.current["target_commitish"], BUILD)

    def test_invalid_run_is_rejected_before_creating_a_draft(self):
        self.github.current = None
        with self.assertRaisesRegex(ValueError, "run"):
            publish(self.github, "latest", BUILD, "local", self.dist)
        self.assertEqual(self.github.events, [])

    def test_latest_rejects_stale_local_pair_before_writes(self):
        self.github.current = None
        for wrong in ("20261223-1111111", "20261222-2222222", "20261305-2222222", "v1"):
            with self.subTest(wrong=wrong):
                for path in self.dist.glob("realms-beyond-*"):
                    path.unlink()
                (self.dist / f"realms-beyond-{wrong}.mrpack").write_bytes(b"client")
                (self.dist / f"realms-beyond-server-{wrong}.zip").write_bytes(b"server")
                with self.assertRaisesRegex(ValueError, "version"):
                    self.publish()
                self.assertEqual(self.github.events, [])

    def test_legacy_pointer_requires_commit_date_and_run(self):
        for suffix in ("20261222-2222222-9.1", "20261223-2222222"):
            with self.subTest(suffix=suffix):
                self.github = FakeGitHub()
                client = f"modpack-neoforge-1.21.1-{suffix}.mrpack"
                server = f"modpack-neoforge-1.21.1-server-{suffix}.zip"
                heading = download_heading(self.github, "latest", client, server)
                self.github.current["body"] = f"<!-- wanzi-pack-release: {BUILD} {client} -->\n\n{heading}"
                for name in (client, server):
                    self.github.files[name] = {"state": "uploaded", "size": 42}
                self.publish()
                self.assertIn(f"{CLIENT}-1.1.mrpack", self.github.current["body"])


class VersionTest(ReleaseFixture):
    client = "realms-beyond-v1"
    server = "realms-beyond-server-v1"

    def test_empty_local_archive_is_rejected_before_creating_a_draft(self):
        self.github.current = None
        (self.dist / f"{self.server}.zip").write_bytes(b"")
        with self.assertRaisesRegex(ValueError, "empty"):
            publish(self.github, "v1", BUILD, "1.1", self.dist)
        self.assertEqual(self.github.events, [])

    def test_initial_version_reports_unavailable_download_and_retries_read_only(self):
        self.github.current = None
        self.github.unavailable = f"{self.server}-1.1.zip"
        with self.assertRaisesRegex(ValueError, "public download failed"):
            publish(self.github, "v1", BUILD, "1.1", self.dist)
        self.assertFalse(self.github.current["draft"])
        self.github.unavailable = None
        self.github.events.clear()
        publish(self.github, "v1", BUILD, "1.2", self.dist)
        self.assertTrue(all(event.startswith("verify ") for event in self.github.events))

    def test_version_draft_retry_cannot_publish_another_attempts_files(self):
        self.github.current = None
        self.github.fail_edit = True
        with self.assertRaisesRegex(RuntimeError, "pointer write failed"):
            publish(self.github, "v1", BUILD, "1.1", self.dist)
        self.github.fail_edit = False
        self.github.events.clear()
        for name in (f"{self.client}-1.1.mrpack", f"{self.server}-1.1.zip"):
            with self.assertRaises(ValueError) as error:
                publish(self.github, "v1", BUILD, "1.2", self.dist)
            self.assertIn(name, str(error.exception))
            self.assertTrue(self.github.current["draft"])
            self.assertEqual(self.github.events, [])
            del self.github.files[name]  # Maintainer removes only the failed attempt.

        publish(self.github, "v1", BUILD, "1.3", self.dist)
        self.assertFalse(self.github.current["draft"])
        self.assertEqual(set(self.github.files), {"original.jar", LEGACY, f"{self.client}-1.3.mrpack", f"{self.server}-1.3.zip"})

    def test_version_tag_rejects_a_matching_pair_for_another_version(self):
        self.github.current = None
        for path in (*self.dist.glob("*.mrpack"), *self.dist.glob("*.zip")):
            path.rename(path.with_name(path.name.replace("-v1.", "-v2.")))
        with self.assertRaisesRegex(ValueError, "version"):
            publish(self.github, "v1", BUILD, "1.1", self.dist)
        self.assertEqual(self.github.events, [])

    def test_version_draft_with_old_pack_names_stops_before_upload(self):
        self.github.current["draft"] = True
        for name in ("modpack-neoforge-1.21.1-v1-99.1.mrpack", "modpack-neoforge-1.21.1-server-v1.zip",
                     "realms-beyond-v1.mrpack"):
            with self.subTest(name=name):
                self.github.files[name] = {"state": "uploaded", "size": 42}
                with self.assertRaisesRegex(ValueError, "previous build"):
                    publish(self.github, "v1", BUILD, "1.1", self.dist)
                self.assertEqual(self.github.events, [])
                self.assertTrue(self.github.current["draft"])
                del self.github.files[name]

    def test_version_retry_rejects_both_renamed_archives_and_changed_bytes(self):
        self.github.current = None
        publish(self.github, "v1", BUILD, "1.1", self.dist)
        self.github.events.clear()
        server = f"{self.server}-1.1.zip"
        self.github.files[server]["digest"] = "sha256:" + "0" * 64
        with self.assertRaisesRegex(ValueError, "matching published"):
            publish(self.github, "v1", BUILD, "1.2", self.dist)
        self.github.files[server]["digest"] = asset_identity(self.dist / f"{self.server}.zip")[0]
        for name in (f"{self.client}-1.1.mrpack", server):
            self.github.files[name.replace("-v1-", "-v2-")] = self.github.files.pop(name)
        self.github.current["body"] = self.github.current["body"].replace("-v1-", "-v2-")
        with self.assertRaisesRegex(ValueError, "matching published"):
            publish(self.github, "v1", BUILD, "1.3", self.dist)
        self.assertEqual(self.github.events, [])

    def test_version_tag_publishes_only_its_pair_and_never_prunes(self):
        self.github.current = None
        self.github.files[OLD_PACK] = {"id": 88, "state": "uploaded"}
        publish(self.github, "v1", BUILD, "1.1", self.dist)
        self.assertNotIn("wait", self.github.events)
        self.assertIn(OLD_PACK, self.github.files)
        self.assertNotIn("new.jar", self.github.files)
        self.assertEqual(self.github.current["make_latest"], "false")
        self.assertNotIn("wanzi-pack-release:", self.github.current["body"])
        self.assertIn(f"/releases/download/v1/{self.client}-1.1.mrpack", self.github.current["body"])
        self.assertIn(f"<!-- wanzi-pack-version: {BUILD} -->", self.github.current["body"])
        self.github.events.clear()
        self.github.current["target_commitish"] = "main"
        (self.dist / f"{self.client}.mrpack").write_bytes(b"rebuilt client")
        (self.dist / f"{self.server}.zip").write_bytes(b"rebuilt server")
        with patch.object(self.github, "check_public", wraps=self.github.check_public) as check:
            publish(self.github, "v1", BUILD, "1.2", self.dist)
        self.assertEqual(check.call_args_list, [call("v1", f"{self.client}-1.1.mrpack", 6),
                                                call("v1", f"{self.server}-1.1.zip", 6)])
        self.assertEqual(self.github.events, [f"verify {self.client}-1.1.mrpack", f"verify {self.server}-1.1.zip"])
        self.github.events.clear()
        self.github.tag_commit = NEWER
        with self.assertRaisesRegex(ValueError, "published commit"):
            publish(self.github, "v1", NEWER, "2.1", self.dist)
        self.assertEqual(self.github.events, [])

    def test_version_retry_rejects_missing_incomplete_or_unavailable_pair_without_writes(self):
        for name in (f"{self.client}-1.1.mrpack", f"{self.server}-1.1.zip"):
            for problem in ("missing", "starter", "empty", "unavailable"):
                with self.subTest(name=name, problem=problem):
                    self.github = FakeGitHub()
                    self.github.current = None
                    publish(self.github, "v1", BUILD, "1.1", self.dist)
                    self.github.events.clear()
                    if problem == "missing":
                        del self.github.files[name]
                    elif problem == "starter":
                        self.github.files[name]["state"] = "starter"
                    elif problem == "empty":
                        self.github.files[name]["size"] = 0
                    else:
                        self.github.unavailable = name
                    error = "public download failed" if problem == "unavailable" else "Missing or incomplete"
                    with self.assertRaisesRegex(ValueError, error):
                        publish(self.github, "v1", BUILD, "1.2", self.dist)
                    self.assertTrue(all(event.startswith("verify ") for event in self.github.events))

    def test_version_retry_rejects_mismatched_heading(self):
        self.github.current = None
        publish(self.github, "v1", BUILD, "1.1", self.dist)
        self.github.events.clear()
        self.github.current["body"] = self.github.current["body"].replace(f"{self.server}-1.1.zip", f"{self.server}-1.2.zip")
        with self.assertRaisesRegex(ValueError, "matching published"):
            publish(self.github, "v1", BUILD, "1.3", self.dist)
        self.assertEqual(self.github.events, [])

    def test_legacy_version_requires_matching_full_commit(self):
        self.github.current["target_commitish"] = BUILD
        with self.assertRaisesRegex(ValueError, "matching published"):
            publish(self.github, "v1", BUILD, "1.1", self.dist)
        client = "modpack-neoforge-1.21.1-v1.mrpack"
        server = "modpack-neoforge-1.21.1-server-v1.zip"
        for name in (client, server):
            self.github.files[name] = {"state": "uploaded", "size": 42}
        publish(self.github, "v1", BUILD, "1.1", self.dist)
        self.assertEqual(self.github.events, [f"verify {client}", f"verify {server}"])
        self.github.events.clear()
        for target in (OLD, "main", BUILD[:7], None):
            with self.subTest(target=target), self.assertRaisesRegex(ValueError, "published"):
                self.github.current["target_commitish"] = target
                publish(self.github, "v1", BUILD, "1.2", self.dist)
        self.assertEqual(self.github.events, [])

    def test_moved_version_tag_is_rejected_before_writes(self):
        self.github.tag_commit = NEWER
        with self.assertRaisesRegex(ValueError, "no longer identifies"):
            publish(self.github, "v1", BUILD, "1.1", self.dist)
        self.assertEqual(self.github.events, [])

    @patch("tools.publish_release.subprocess.run")
    def test_upload_uses_release_specific_absolute_url_and_binary_input(self, run):
        release = {"upload_url": "https://uploads.github.com/repos/owner/pack/releases/1/assets{?name,label}"}
        self.github = GitHub("owner/pack")
        self.github.upload(release, self.dist / "new.jar", "new.jar")
        argv = run.call_args.args[0]
        self.assertEqual(argv[:4], ["gh", "api", "https://uploads.github.com/repos/owner/pack/releases/1/assets?name=new.jar", "--method"])
        self.assertIn(str(self.dist / "new.jar"), argv)

    @patch("tools.publish_release.subprocess.run")
    def test_checks_only_final_public_response(self, run):
        github = GitHub("owner/pack")
        headers = "HTTP/2 302\ncontent-length: 0\n\nHTTP/2 200\ncontent-length: 8\ncontent-disposition: attachment\n\n200"
        run.return_value = subprocess.CompletedProcess([], 0, headers)
        github.check_public("latest", "test.jar", 8)
        with self.assertRaisesRegex(ValueError, "expected attachment"):
            github.check_public("latest", "test.jar", 0)


if __name__ == "__main__":
    unittest.main()
