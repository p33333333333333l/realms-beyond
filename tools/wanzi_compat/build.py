#!/usr/bin/env python3
import argparse
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import tomllib
from zipfile import ZipFile, ZipInfo


ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT.parents[1]))

from tools.build_release import CACHE
from tools.install_server import fetch_mod
from verify_pack import load_lock


NEOFORGE = Path("net/neoforged/neoforge/21.1.268")
LOADER = Path("net/neoforged/fancymodloader/loader/4.0.45/loader-4.0.45.jar")


def main():
    parser = argparse.ArgumentParser(description="Build wanzi_compat with JDK 21 and the locked mod APIs.")
    parser.add_argument("--java-home", type=Path, required=True)
    parser.add_argument("--libraries", type=Path, required=True, help="Installed NeoForge 21.1.268 libraries root")
    parser.add_argument("--side", choices=("client", "server"), required=True)
    parser.add_argument("--output", type=Path, default=ROOT.parent.parent / "dist/wanzi-compat-1.7.6.jar")
    args = parser.parse_args()

    classpath = [args.libraries / rel for rel in (
        NEOFORGE / f"neoforge-21.1.268-{args.side}.jar",
        Path(f"net/minecraft/{args.side}/1.21.1-20240808.144430/{args.side}-1.21.1-20240808.144430-srg.jar"),
        NEOFORGE / "neoforge-21.1.268-universal.jar",
        Path("org/joml/joml/1.10.5/joml-1.10.5.jar"),
        Path("com/mojang/datafixerupper/8.0.16/datafixerupper-8.0.16.jar"),
        Path("it/unimi/dsi/fastutil/8.5.12/fastutil-8.5.12.jar"),
        Path("com/google/code/gson/gson/2.10.1/gson-2.10.1.jar"),
        LOADER,
        Path("net/neoforged/bus/8.0.5/bus-8.0.5.jar"),
        Path("net/fabricmc/sponge-mixin/0.16.4+mixin.0.8.7/sponge-mixin-0.16.4+mixin.0.8.7.jar"),
        Path("com/mojang/brigadier/1.3.10/brigadier-1.3.10.jar"),
        Path("net/neoforged/mergetool/2.0.0/mergetool-2.0.0-api.jar"),
    )]
    for entry in classpath:
        if not entry.is_file():
            parser.error(f"missing compile dependency: {entry}")

    javac = args.java_home / "bin/javac"
    version = subprocess.check_output([javac, "-version"], text=True).strip()
    if version.split()[1].split(".")[0] != "21":
        parser.error(f"JDK 21 is required, found {version}")
    entries = load_lock(ROOT.parents[1] / "pack.lock.json")["server"].values()
    CACHE.mkdir(exist_ok=True)
    for project in (
        "YDWv8k6N", "TaSmHw8V",
        "nfn13YXA", "9s6osm5g", "lhGA9TYQ",
        "LNytGWDc", "qnQsVE2z", "kjZCvAn6",
        "1777943",
        "DebMSCVn",
        "281993",
        "R0bDWFAW",
        "J8yr3TFW", "1709833",
        "vxjWPILz", "R7r9n6Wu",
        "ePVLCraM", "cuIIkdlx",
    ):
        entry, = (e for e in entries if str((e["source"] or {}).get("project_id")) == project)
        artifact = CACHE / entry["sha256"].lower()
        fetch_mod(entry, artifact, strict_cache=True)
        if project == "DebMSCVn":
            manifest = "META-INF/neoforge.mods.toml"
            with ZipFile(artifact) as jar:
                cannon, = tomllib.loads(jar.read(manifest).decode())["mods"]
            patch = tomllib.loads((ROOT / "src/main/resources" / manifest).read_text(encoding="utf-8"))
            dependency, = (d for d in patch["dependencies"]["wanzi_compat"] if d["modId"] == cannon["modId"])
            if dependency["versionRange"] != f"[{cannon['version']}]":
                parser.error(f"recheck CannonTargets with Fast Schematic Cannon {cannon['version']}")
        classpath.append(artifact)
    sources = sorted((ROOT / "src/main/java").rglob("*.java"))
    resources = ROOT / "src/main/resources"
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="wanzi-compat-", dir=args.output.parent) as temporary:
        work = Path(temporary)
        classes = work / "classes"
        gui = ["-sourcepath", ROOT / "src/compileOnly", "-implicit:none"] if args.side == "server" else []
        subprocess.run([
            javac, *gui, "--release", "21", "-proc:none", "-g:none", "-encoding", "UTF-8",
            "-classpath", os.pathsep.join(map(os.fspath, classpath)), "-d", classes, *sources,
        ], check=True)
        artifact = work / "wanzi-compat.jar"
        entries = {"META-INF/MANIFEST.MF": b"Manifest-Version: 1.0\r\n\r\n"}
        for directory in (classes, resources):
            for entry in sorted(directory.rglob("*")):
                if entry.is_file():
                    name = entry.relative_to(directory).as_posix()
                    if name.startswith(("net/minecraft/", "com/mojang/")):
                        raise ValueError(f"unexpected game class: {name}")
                    if name in entries:
                        raise ValueError(f"duplicate jar entry: {name}")
                    entries[name] = entry.read_bytes()
        with ZipFile(artifact, "w") as jar:
            for name, contents in entries.items():
                jar.writestr(ZipInfo(name), contents)
        artifact.replace(args.output)
    print(f"{version}: compiled {len(sources)} Java sources to {args.output}")


if __name__ == "__main__":
    main()
