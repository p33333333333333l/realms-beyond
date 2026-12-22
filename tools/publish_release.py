#!/usr/bin/env python3
"""Publish verified assets before changing the public pack selection."""

from datetime import date
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import time
from urllib.parse import quote


SLUG = "realms-beyond"
LEGACY_SLUG = "modpack-neoforge-1.21.1"
REPOSITORY = f"p33333333333333l/{SLUG}"
POINTER = "wanzi-pack-release:"
VERSION = "wanzi-pack-version:"
ARCHIVES = "wanzi-pack-archives:"
SHA = r"[0-9a-f]{40}"
PACK_SLUG = rf"(?:{re.escape(SLUG)}|{re.escape(LEGACY_SLUG)})"
RUN = r"[0-9]+\.[0-9]+"
PACK_NAME = re.compile(
    rf"(?P<slug>{PACK_SLUG})-(?P<server>server-)?(?P<day>[0-9]{{8}})-(?P<commit>[0-9a-f]{{7,40}})"
    rf"(?:-{RUN})?(?(server)\.zip|\.mrpack)"
)


class GitHub:
    def __init__(self, repository):
        self.repo = f"repos/{repository}"
        self.downloads = f"https://github.com/{repository}/releases/download"

    def api(self, endpoint, *, method="GET", data=None, paginate=False):
        args = ["gh", "api", endpoint, "--method", method]
        if paginate:
            args += ["--paginate", "--slurp"]
        payload = None
        if data is not None:
            args += ["--input", "-", "-H", "Content-Type: application/json"]
            payload = json.dumps(data)
        response = subprocess.run(args, input=payload, capture_output=True, text=True, check=True)
        return json.loads(response.stdout) if response.stdout else None

    def release(self, tag):
        pages = self.api(f"{self.repo}/releases?per_page=100", paginate=True)
        return next((item for page in pages for item in page if item["tag_name"] == tag), None)

    def assets(self, release):
        pages = self.api(f"{self.repo}/releases/{release['id']}/assets?per_page=100", paginate=True)
        return {item["name"]: item for page in pages for item in page}

    def edit(self, release, **data):
        self.api(f"{self.repo}/releases/{release['id']}", method="PATCH", data=data)

    def upload(self, release, path, name):
        url = release["upload_url"].split("{", 1)[0]
        subprocess.run(["gh", "api", f"{url}?name={quote(name, safe='')}", "--method", "POST",
                        "--input", str(path), "-H", "Content-Type: application/octet-stream", "--silent"],
                       capture_output=True, text=True, check=True)

    def wait_for_download_cache(self):
        # The website caches the selected filenames for 120 seconds.
        time.sleep(125)

    def public_url(self, tag, name):
        return f"{self.downloads}/{quote(tag, safe='')}/{quote(name, safe='')}"

    def check_public(self, tag, name, size):
        # GitHub can take a moment to serve a freshly uploaded asset on its public CDN.
        result = subprocess.run([
            "curl", "--silent", "--show-error", "--fail", "--location", "--head", "--max-time", "20",
            "--retry", "3", "--retry-all-errors", "--write-out", "%{http_code}",
            self.public_url(tag, name),
        ], capture_output=True, text=True, check=True)
        headers, status = result.stdout[:-3], result.stdout[-3:]
        last_headers = headers.strip().split("\n\n")[-1]
        if (status != "200" or not re.search(r"^content-disposition:\s*attachment\b", last_headers, re.I | re.M)
                or not re.search(rf"^content-length:[ \t]*{size}[ \t]*$", last_headers, re.I | re.M)):
            raise ValueError(f"Public download did not return the expected attachment: {tag}/{name}")


def current_selection(release):
    lines = [line for line in (release["body"] or "").splitlines() if line.startswith(f"<!-- {POINTER}")]
    if not lines:
        return None, None
    if len(lines) == 1:
        match = re.fullmatch(rf"<!-- {POINTER} ({SHA}) ([A-Za-z0-9._-]+\.mrpack) -->", lines[0])
        if match:
            return match.groups()
    raise ValueError("The current release pointer is malformed")


def on_main(github, commit):
    head = github.api(f"{github.repo}/git/ref/heads/main")["object"]["sha"]
    if head == commit or github.api(f"{github.repo}/compare/{commit}...{head}")["status"] == "ahead":
        return True
    print(f"Skipping {commit}: it is no longer in current main history ({head})")
    return False


def tagged_commit(github, git_object):
    while git_object["type"] == "tag":
        git_object = github.api(f"{github.repo}/git/tags/{git_object['sha']}")["object"]
    if git_object["type"] != "commit":
        raise ValueError("Release tag does not point at a commit")
    return git_object["sha"]


def verify_version_tag(github, tag, commit):
    git_object = github.api(f"{github.repo}/git/ref/tags/{quote(tag, safe='')}")["object"]
    if tagged_commit(github, git_object) != commit:
        raise ValueError(f"Tag {tag} no longer identifies the checked-out commit")


def published_version_commit(release):
    markers = [line for line in (release["body"] or "").splitlines() if VERSION in line]
    if markers:
        match = re.fullmatch(rf"<!-- {VERSION} ({SHA}) -->", markers[0])
        if len(markers) == 1 and match:
            return match[1]
        raise ValueError("Malformed published version commit")
    # A legacy branch name cannot establish where the tag pointed at publication.
    target = release.get("target_commitish") or ""
    if not re.fullmatch(SHA, target):
        raise ValueError("Cannot verify the published version commit")
    return target


def asset_identity(path):
    with path.open("rb") as stream:
        digest = "sha256:" + hashlib.file_digest(stream, "sha256").hexdigest()
    return (digest, path.stat().st_size)


def check_asset(assets, name, identity):
    digest, size = identity
    asset = assets.get(name, {})
    if asset.get("state") != "uploaded" or asset.get("digest") != digest or asset.get("size") != size:
        raise ValueError(f"Published digest, size or state differs for {name}. Use a new filename for new content.")


def ensure_assets(github, release, files, existing):
    expected = {name: asset_identity(path) for path, name in files}
    for name, asset in existing.items():
        if name in expected and asset["state"] != "starter":
            check_asset(existing, name, expected[name])
    for path, name in files:
        asset = existing.get(name)
        if asset and asset["state"] == "starter" and asset["size"] == 0:
            # GitHub can leave an empty asset after a failed upload. No published file is removed.
            github.api(f"{github.repo}/releases/assets/{asset['id']}", method="DELETE")
            asset = None
        if not asset:
            github.upload(release, path, name)

    uploaded = github.assets(release)
    for name, identity in expected.items():
        check_asset(uploaded, name, identity)
    return expected


def download_heading(github, tag, client_name, server_name):
    return (f"[下载客户端 `{client_name}`]({github.public_url(tag, client_name)}) · "
            f"[下载服务端 `{server_name}`]({github.public_url(tag, server_name)})")


def selected_pair(github, release, tag, assets, selected):
    body = release["body"] or ""
    headings = [line for line in body.splitlines() if line.startswith("[下载客户端 `")]
    # Older fixed releases used unnumbered tag filenames and had no download heading.
    if not headings and tag != "latest" and VERSION not in body:
        pairs = [(f"{slug}-{tag}.mrpack", f"{slug}-server-{tag}.zip")
                 for slug in (SLUG, LEGACY_SLUG) if f"{slug}-{tag}.mrpack" in assets]
        return pairs[0] if len(pairs) == 1 else None
    if len(headings) != 1:
        return None
    match = re.match(rf"\[下载客户端 `({PACK_SLUG})-([A-Za-z0-9][A-Za-z0-9._-]*)\.mrpack`\]", headings[0])
    if not match:
        return None
    slug, suffix = match.groups()
    if tag != "latest" and not re.fullmatch(rf"{re.escape(tag)}-{RUN}", suffix):
        return None
    client = f"{slug}-{suffix}.mrpack"
    if selected is not None and selected != client:
        return None
    server = f"{slug}-server-{suffix}.zip"
    sources = [github]
    if slug == LEGACY_SLUG and github.repo == f"repos/{REPOSITORY}":
        sources.append(GitHub(f"p33333333333333l/{LEGACY_SLUG}"))
    if any(download_heading(source, tag, client, server) == headings[0] for source in sources):
        return client, server
    return None


def archive_record(identities):
    files = " ".join(f"{name} {digest} {size}" for name, (digest, size) in identities.items())
    return f"<!-- {ARCHIVES} {files} -->"


def check_downloads(github, tag, identities):
    for name, (_, size) in identities.items():
        github.check_public(tag, name, size)


def verified_selection(github, release, tag, assets, selected=None):
    pair = selected_pair(github, release, tag, assets, selected)
    if not pair:
        return None
    # Rebuilt archives can differ in timestamps. Check the selected uploads, not the rebuilds.
    identities = {}
    for name in pair:
        asset = assets.get(name, {})
        if asset.get("state") != "uploaded" or not isinstance(asset.get("size"), int) or asset["size"] <= 0:
            if tag != "latest":
                raise ValueError(f"Missing or incomplete published attachment: {tag}/{name}")
            return None
        identities[name] = (asset.get("digest"), asset["size"])
    records = [line for line in (release["body"] or "").splitlines() if ARCHIVES in line]
    # Pre-rename releases had no archive record. Keep their read-only migration check.
    if (records or not pair[0].startswith(f"{LEGACY_SLUG}-")) and records != [archive_record(identities)]:
        return None
    check_downloads(github, tag, identities)
    return identities


def rolling_pack(name):
    match = PACK_NAME.fullmatch(name)
    if not match or (match["slug"] == SLUG and len(match["commit"]) != 7):
        return False
    try:
        date.fromisoformat(match["day"])
    except ValueError:
        return False
    return True


def prune_latest(github, release, commit, existing, expected):
    if os.environ.get("RB_KEEP_OLD_PACKS") == "1":
        return
    old = {name: asset["id"] for name, asset in existing.items()
           if name not in expected and rolling_pack(name) and asset.get("id")}
    if not old:
        return
    github.wait_for_download_cache()
    # Public checks may retry for a while. Read the deletion targets only after they finish.
    check_downloads(github, "latest", expected)
    client, server = expected
    assets = github.assets(release)
    for name, identity in expected.items():
        check_asset(assets, name, identity)
    latest = github.release("latest")
    if (not latest or latest["id"] != release["id"] or latest["draft"]
            or current_selection(latest) != (commit, client)
            or selected_pair(github, latest, "latest", assets, client) != (client, server)
            or [line for line in latest["body"].splitlines() if ARCHIVES in line] != [archive_record(expected)]):
        raise ValueError("Cannot confirm latest selection before cleanup")
    for name, asset_id in old.items():
        if assets.get(name, {}).get("id") == asset_id:
            github.api(f"{github.repo}/releases/assets/{asset_id}", method="DELETE")


def publish(github, tag, commit, run, directory=Path("dist")):
    rolling = tag == "latest"
    if rolling and not on_main(github, commit):
        return
    if not rolling:
        verify_version_tag(github, tag, commit)

    release = github.release(tag)
    existing = None
    clients = list(directory.glob("*.mrpack"))
    if rolling:
        public = release is not None and not release["draft"]
        previous, selected = current_selection(release) if public else (None, None)
        if previous == commit:
            # Pre-rename builds used Git's variable-length abbreviated commit.
            pack = PACK_NAME.fullmatch(selected)
            legacy = pack and pack["slug"] == LEGACY_SLUG and commit.startswith(pack["commit"])
            matches = legacy or (
                len(clients) == 1 and re.fullmatch(rf"{re.escape(clients[0].stem)}-{RUN}\.mrpack", selected))
            existing = github.assets(release)
            verified = matches and verified_selection(github, release, tag, existing, selected)
            if verified:
                if ARCHIVES in release["body"]:
                    prune_latest(github, release, commit, existing, verified)
                print(f"Already published: {commit}")
                return
        # The tag is only a migration baseline. From the first pointer onward, use its commit.
        if public and not previous:
            previous = tagged_commit(github, github.api(f"{github.repo}/git/ref/tags/latest")["object"])
        if not public:
            refs = github.api(f"{github.repo}/git/matching-refs/tags/latest")
            legacy = next((ref for ref in refs if ref["ref"] == "refs/tags/latest"), None)
            if legacy:
                previous = tagged_commit(github, legacy["object"])
        if previous and previous != commit:
            comparison = github.api(f"{github.repo}/compare/{previous}...{commit}")
            if comparison["status"] not in ("ahead", "identical"):
                print(f"Skipping {commit}: does not descend from the current release")
                return
    if not rolling and release and not release["draft"]:
        if published_version_commit(release) != commit:
            raise ValueError(f"Tag {tag} no longer identifies the published commit")
        if not verified_selection(github, release, tag, github.assets(release)):
            raise ValueError(f"Cannot verify matching published client and server attachments for {tag}")
        print(f"Already published: {tag}")
        return

    servers = list(directory.glob("*-server-*.zip"))
    if len(clients) != 1 or len(servers) != 1:
        raise ValueError("Expected exactly one client and one server pack in dist/")
    client, = clients
    server, = servers
    version = client.stem.removeprefix(f"{SLUG}-")
    if (not client.stem.startswith(f"{SLUG}-") or not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._-]*", version)
            or server.stem != f"{SLUG}-server-{version}" or (not rolling and version != tag)):
        raise ValueError("Expected matching realms-beyond client and server versions")
    for path in (client, server):
        if not path.stat().st_size:
            raise ValueError(f"Cannot publish empty archive: {path.name}")
    notes = (directory / "RELEASE_NOTES.md").read_text(encoding="utf-8")
    # Build archives contain timestamps. An attempt can stage a fresh pair without replacing the previous one.
    client_name = f"{client.stem}-{run}{client.suffix}"
    server_name = f"{server.stem}-{run}{server.suffix}"
    title = "Latest pack build" if rolling else f"Pack {tag}"
    heading = download_heading(github, tag, client_name, server_name)
    body = f"{heading}\n\n" + notes.replace(client.name, client_name).replace(server.name, server_name)
    if rolling:
        body = f"<!-- {POINTER} {commit} {client_name} -->\n\n{body}"
    else:
        body = f"<!-- {VERSION} {commit} -->\n\n{body}"
    if not release:
        payload = {"tag_name": tag, "name": title, "draft": True, "target_commitish": commit}
        release = github.api(f"{github.repo}/releases", method="POST", data=payload)

    if existing is None:
        existing = github.assets(release)
    if not rolling and release["draft"]:
        # Unlike latest, a fixed release cannot shed failed attempts after it goes public.
        suffix = rf"{re.escape(tag)}(?:-{RUN})?"
        pack = re.compile(rf"{PACK_SLUG}-(?:{suffix}\.mrpack|server-{suffix}\.zip)")
        other = [name for name in existing if name not in (client_name, server_name) and pack.fullmatch(name)]
        if other:
            raise ValueError(f"Review previous build attachments in draft {tag} before retrying: {', '.join(other)}")
    expected = ensure_assets(github, release, [(client, client_name), (server, server_name)], existing)
    body = body.rstrip() + "\n\n" + archive_record(expected)
    draft = release["draft"]

    if not draft:
        check_downloads(github, tag, expected)
    if rolling and not on_main(github, commit):
        return
    if not rolling:
        verify_version_tag(github, tag, commit)

    # One write publishes a verified draft or changes the selection on the existing public release.
    draft_target = {"target_commitish": commit} if draft else {}
    github.edit(release, name=title, body=body, draft=False, make_latest="true" if rolling else "false", **draft_target)
    if draft:
        check_downloads(github, tag, expected)
    if rolling:
        prune_latest(github, release, commit, existing, expected)


if __name__ == "__main__":
    try:
        tag = os.environ["GITHUB_REF_NAME"] if os.environ["GITHUB_REF_TYPE"] == "tag" else "latest"
        commit = subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip()
        run = f"{os.environ['GITHUB_RUN_ID']}.{os.environ['GITHUB_RUN_ATTEMPT']}"
        publish(GitHub(os.environ["GITHUB_REPOSITORY"]), tag, commit, run)
    except subprocess.CalledProcessError as exc:
        sys.exit(exc.stderr or str(exc))
    except (OSError, ValueError) as exc:
        sys.exit(f"error: {exc}")
