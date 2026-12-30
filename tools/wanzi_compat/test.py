#!/usr/bin/env python3
"""Check wanzi_compat and the REI patch against the locked release artifacts."""

import argparse
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import tomllib
from zipfile import ZipFile


ROOT = Path(__file__).resolve().parents[2]
TOOL = ROOT / "tools/wanzi_compat"
sys.path.insert(0, str(ROOT))

from tools.build_release import CACHE, DIST
from tools.install_server import fetch_mods, mod_hashes
from verify_pack import BASELINE, load_lock, sha256_of


DEPENDENCIES = (
    "it/unimi/dsi/fastutil/8.5.12/fastutil-8.5.12.jar",
    "net/fabricmc/sponge-mixin/0.16.4+mixin.0.8.7/sponge-mixin-0.16.4+mixin.0.8.7.jar",
    "net/neoforged/coremods/7.0.3/coremods-7.0.3.jar",
    "cpw/mods/modlauncher/11.0.5/modlauncher-11.0.5.jar",
    "cpw/mods/securejarhandler/3.0.8/securejarhandler-3.0.8.jar",
    "org/openjdk/nashorn/nashorn-core/15.4/nashorn-core-15.4.jar",
    "org/apache/logging/log4j/log4j-api/2.22.1/log4j-api-2.22.1.jar",
    "org/apache/logging/log4j/log4j-core/2.22.1/log4j-core-2.22.1.jar",
    *(f"org/ow2/asm/{artifact}/9.10.1/{artifact}-9.10.1.jar"
      for artifact in ("asm", "asm-tree", "asm-commons", "asm-analysis", "asm-util")),
)
INPUTS = (("modrinth", "Yd4wb5wZ"), ("curseforge", 1750394), ("curseforge", 1777943), ("curseforge", 1707246),
          ("modrinth", "TcN3MJnS"), ("modrinth", "LNytGWDc"),
          ("modrinth", "1DBmt9a2"), ("modrinth", "ABIMzABM"), ("modrinth", "vxjWPILz"),
          ("modrinth", "2LzatVny"), ("modrinth", "R0bDWFAW"))


def patched_jar(libraries, side):
    version = BASELINE["neoforge"]
    return libraries / f"net/neoforged/neoforge/{version}/neoforge-{version}-{side}.jar"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--java-home", type=Path, required=True, help="JDK 21 home")
    parser.add_argument("--libraries", type=Path, required=True, help="Installed NeoForge server libraries root")
    parser.add_argument("--client-libraries", type=Path, help="Also check client travel and font reload anchors")
    args = parser.parse_args()

    java_home = args.java_home.resolve()
    libraries = args.libraries.resolve()
    javac = java_home / "bin/javac"
    java = java_home / "bin/java"
    dependencies = [libraries / artifact for artifact in DEPENDENCIES]
    anchors = [libraries / "net/minecraft/server/1.21.1-20240808.144430/server-1.21.1-20240808.144430-srg.jar",
               patched_jar(libraries, "server")]
    if args.client_libraries is not None:
        anchors.append(patched_jar(args.client_libraries.resolve(), "client"))
        anchors.append(args.client_libraries.resolve() / "net/minecraft/client/1.21.1-20240808.144430/client-1.21.1-20240808.144430-srg.jar")
        code = subprocess.check_output([java_home / "bin/javap", "-p", "-c", "-classpath", os.pathsep.join(map(str, anchors[-2:])),
                                        "net.minecraft.client.sounds.SoundEngine"], text=True)
        stream = code.partition("void lambda$play$8(")[2].split("\n\n")[0]
        if not 0 <= stream.find("Channel.attachBufferStream:") < stream.find("Channel.play:"):
            parser.error("recheck MusicStart: expected an attached stream before playback")

    by_side = load_lock(ROOT / "pack.lock.json")
    locked = by_side["server"].values()
    patch = [entry for entry in locked if (entry["source"] or {}).get("build_tool") == "tools/wanzi_compat/build.py"]
    if len(patch) != 1:
        parser.error("expected one locked wanzi_compat artifact")
    mod = DIST / Path(patch[0]["path"]).name
    for path in (javac, java, mod, *dependencies, *anchors):
        if not path.is_file():
            parser.error(f"missing required file: {path}")
    if sha256_of(mod) != mod_hashes(patch[0])["sha256"]:
        parser.error(f"built artifact does not match pack.lock.json: {mod}")
    expected = {f"wanzi_compat_{name}": f"coremods/{name}.js"
                for name in ("shutdown_budget", "arena_trees", "sea_bunny_travel", "road_gate", "blueprint_warmup", "blur_logging", "slime_jump", "font_reload", "locate",
                             "punchy_catalog", "cookery", "menu_text", "guardian_slots", "meal_finish", "backrooms_death", "village_stations", "village_entrances", "field_guide")}
    with ZipFile(mod) as jar:
        metadata, = tomllib.loads(jar.read("META-INF/neoforge.mods.toml").decode())["mods"]
        if metadata["modId"] != "wanzi_compat" or metadata["displayName"] != "未至之境":
            parser.error("unexpected bundled mod ID or display name")
        for locale, title in (("zh_cn", metadata["displayName"]), ("en_us", "Realms Beyond")):
            lang = json.loads(jar.read(f"assets/wanzi_compat/lang/{locale}.json"))
            if lang.get("itemGroup.wanzi_compat") != title:
                parser.error(f"unexpected creative tab title for {locale}")
        assets = "assets/wanzi_compat"
        for name in ("starlight_fountain", "winter_globe"):
            variants = json.loads(jar.read(f"{assets}/blockstates/{name}.json"))["variants"]
            if variants != {"": {"model": f"wanzi_compat:block/{name}"}}:
                parser.error(f"{name} should have only one always-on model")
            for kind in ("block", "item"):
                jar.getinfo(f"{assets}/models/{kind}/{name}.json")
            recipe = json.loads(jar.read(f"data/wanzi_compat/recipe/{name}.json"))
            if recipe["result"]["id"] != f"wanzi_compat:{name}":
                parser.error(f"unexpected recipe output for {name}")
        if any(path.endswith(("/carol_box.json", "_off.json")) for path in jar.namelist()):
            parser.error("obsolete separate music box or off state")
        flight = jar.read("wanzi/compat/StarShow$Flight.class")
        if b"getMainCamera" in flight or b"net/minecraft/client/Camera" in jar.read("wanzi/compat/Bloom.class"):
            parser.error("firework trajectories must not follow the viewer")
        guard = jar.read("wanzi/compat/CarolPlayers.class")
        for event in ("PlayerInteractEvent$EntityInteract;", "PlayerInteractEvent$EntityInteractSpecific;", "AttackEntityEvent;"):
            if event.encode() not in guard:
                parser.error(f"missing snowman protection for {event}")
        mixins = json.loads(jar.read("wanzi.mixins.json"))
        if (set(mixins["client"]) != {"BookPanel", "BookCollections", "BookSearch", "AnimalPages", "GuideTab", "EmojiTextures", "MusicStart", "CarriageSync", "CarriageFloor", "CarolPerformance"}
                or mixins.get("mixins") != ["CannonTargets", "VillageSpawn", "SettlementBuffer", "VillageLayout", "StreetView", "RoadApproach", "SlimeMerging", "RailSites", "RailSegment", "RailStation", "StationNames", "BridgeVariants", "RailClearing", "RailClearance", "MaidTasks", "MaidSpearVisibility", "MaidGatheringVisibility", "MaidCamp", "MaidTimber"] or mixins.get("server")
                or b'config = "wanzi.mixins.json"' not in jar.read("META-INF/neoforge.mods.toml")):
            parser.error("unexpected common or client mixin registration")
        for name in mixins["mixins"] + mixins["client"]:
            jar.getinfo(mixins["package"].replace(".", "/") + f"/{name}.class")
        for tag in ("settlements", "raider_sites"):
            name = f"data/wanzi_compat/tags/worldgen/structure/{tag}.json"
            if jar.read(name) != (TOOL / "src/main/resources" / name).read_bytes():
                parser.error(f"outdated structure tag in {mod}: {tag}")
        jar.getinfo("wanzi/compat/RecipePages.class")
        if any(name.startswith(("net/minecraft/", "com/mojang/")) for name in jar.namelist()):
            parser.error("compile-only Minecraft interfaces leaked into wanzi_compat")
        scripts = json.loads(jar.read("META-INF/coremods.json"))
        if scripts != expected:
            parser.error(f"unexpected META-INF/coremods.json in {mod}: {scripts}")

    inputs = []
    for provider, project in INPUTS:
        matches = [entry for entry in locked if entry["side"] == "both"
                   and (entry["source"] or {}).get("provider") == provider
                   and entry["source"].get("project_id") == project]
        if len(matches) != 1:
            parser.error(f"expected one locked dual-side artifact for {provider}/{project}")
        inputs.append(matches[0])

    punchy = [entry for entry in by_side["client"].values()
              if (entry["source"] or {}).get("provider") == "modrinth"
              and entry["source"].get("project_id") == "8aoMKplv"]
    if len(punchy) != 1 or punchy[0]["side"] != "client":
        parser.error("expected one locked client-only artifact for modrinth/8aoMKplv")
    inputs.append(punchy[0])

    for project in (1715908, 1709833, 1779874, 1717907):
        menu, = (e for e in by_side["client"].values() if (e["source"] or {}).get("provider") == "curseforge"
                 and e["source"].get("project_id") == project)
        inputs.append(menu)

    for project, side in (("NUY1qSYj", "server"), ("k5D5FLQ4", "both"),
                          ("ltRggnDx", "both"), ("RV1qfVQ8", "both")):
        entry, = (e for e in locked if e["side"] == side and (e["source"] or {}).get("project_id") == project)
        inputs.append(entry)

    for project, side in (("NK39zBp2", "client"), ("v17FatAc", "both"),
                          ("klXONLDA", "both"), ("aC3cM3Vq", "client"), ("QOJOg1gE", "both"),
                          ("m7rNOr2S", "both"), (821147, "both")):
        entry, = (e for e in by_side["client"].values() if e["side"] == side
                  and (e["source"] or {}).get("project_id") == project)
        inputs.append(entry)

    def cache_path(entry):
        return CACHE / entry["sha256"].lower()

    rei_tool = "tools/PatchReiTags.java"
    rei, = (entry for entry in by_side["client"].values() if (entry["source"] or {}).get("patch_tool") == rei_tool)
    original = by_side["server"][rei["path"]]
    CACHE.mkdir(exist_ok=True)
    breeding, = (entry for entry in by_side["client"].values() if entry["side"] == "client"
                 and (entry["source"] or {}).get("project_id") == "9Pk89J3g")
    emoji, = (entry for entry in locked if entry["side"] == "both"
              and (entry["source"] or {}).get("project_id") == "72GXx2MO")
    railways, = (e for e in locked if e["side"] == "both" and (e["source"] or {}).get("project_id") == "R7r9n6Wu")
    maidtask, = (e for e in locked if e["side"] == "both" and (e["source"] or {}).get("project_id") == 1618047)
    logging_mod, = (e for e in locked if e["side"] == "both" and (e["source"] or {}).get("project_id") == "J8yr3TFW")
    rsls, = (e for e in by_side["client"].values() if e["side"] == "client" and (e["source"] or {}).get("project_id") == "SKW62Pht")
    fetch_mods([*inputs, original, breeding, emoji, railways, maidtask, logging_mod, rsls], cache_path, strict_cache=True)
    code = subprocess.check_output([java_home / "bin/javap", "-p", "-c", "-classpath", cache_path(rsls),
                                    "com.ishland.fabric.rsls.mixin.MixinSoundSystem"], text=True)
    task = code.partition("void lambda$rsls$schedulePlay$")[2].split("\n\n")[0]
    if ("void rsls$schedulePlay(net.minecraft.client.resources.sounds.SoundInstance);" not in code
            or not 0 <= task.find("Set.remove:") < task.find("rsls$playInternal0:")):
        parser.error("recheck MusicStart: RSLS changed its pending sound handoff")

    code = subprocess.check_output([java_home / "bin/javap", "-p", "-c", "-classpath", cache_path(logging_mod),
                                    "studio.fantasyit.maid_useful_task.task.MaidTreeTask",
                                    "studio.fantasyit.maid_useful_task.util.MaidUtils"], text=True)
    cut = code.partition("boolean tryDestroyBlock(")[2].split("\n\n")[0]
    if (cut.count("MaidUtils.destroyBlock:") != 1 or "ServerPlayerGameMode.destroyBlock:" in code
            or "vanillatimber/" in code or "EntityMaid.dropResourcesToMaidInv:" not in code):
        parser.error("recheck MaidTimber: ordinary logging must notify Timber only once")

    code = subprocess.check_output([java_home / "bin/javap", "-p", "-c", "-classpath", cache_path(maidtask),
                                    "com.example.maidtask.task.MaidCampTask",
                                    "com.example.maidtask.behavior.BuildHouseBehavior"], text=True)
    start = code.partition("protected void start(")[2].split("\n\n")[0]
    if ("// String camp_site\n" not in code or start.count("Method clearVolume:") != 1
            or "Level.setBlock" in start or "Level.destroyBlock" in start):
        parser.error("recheck MaidCamp: cooldown must run before the camp changes any blocks")

    promaid, = (e for e in inputs if e["source"].get("project_id") == 1707246)
    for task, uid in (("MaidMineTask", "mine"), ("MaidWoodTask", "woodcut")):
        code = subprocess.check_output([java_home / "bin/javap", "-p", "-c", "-classpath", cache_path(promaid),
                                        f"com.maidsmart.task.{task}"], text=True)
        if "boolean isHidden(" in code or f"// String maid_smart:{uid}\n" not in code:
            parser.error(f"recheck MaidGatheringVisibility: {task} changed its visibility or ID")
    code = subprocess.check_output([java_home / "bin/javap", "-p", "-c", "-classpath", cache_path(promaid),
                                    "com.maidsmart.combat.MaidSpearTask"], text=True)
    enabled = code.partition("boolean isEnable(")[2].split("\n\n")[0]
    if ("boolean isHidden(" in code or "SpearCoreCompat.iconStack:" not in enabled
            or "ItemStack.isEmpty:" not in enabled or "aload_1" in enabled):
        parser.error("recheck MaidSpearVisibility: Promaid changed its visibility or equipment checks")
    create, = (e for e in inputs if e["source"].get("project_id") == "LNytGWDc")
    code = subprocess.check_output([java_home / "bin/javap", "-p", "-c", "-classpath", cache_path(create),
                                    "com.simibubi.create.content.trains.entity.CarriageSyncData",
                                    "com.simibubi.create.foundation.events.ClientEvents"], text=True)
    read = code.partition("void read(net.minecraft.network.FriendlyByteBuf);")[2].split("\n\n")[0]
    step = code.partition("void approach(")[2].split("\n\n")[0]
    post = code.partition("void onTickPost(")[2].split("\n\n")[0]
    tick = code.partition("void onTick(boolean);")[2].split("\n\n")[0]
    if ("Field ticksSince:I" not in read or "Field ticksSince:I" not in step or "EntityType.updateInterval:" not in step
            or "Method onTick:(Z)V" not in post or tick.count("ContraptionHandler.tick:") != 1):
        parser.error("recheck the carriage sync interval and gangway collision order")
    collider = subprocess.check_output([java_home / "bin/javap", "-p", "-v", "-classpath", cache_path(create),
                                        "com.simibubi.create.content.contraptions.ContraptionCollider"], text=True)
    if "AbstractContraptionEntity.canCollideWith:(Lnet/minecraft/world/entity/Entity;)Z" not in collider:
        parser.error("recheck the carriage floor collision filter")
    bridge = "com.vodmordia.railwaysuntold.worldgen.placement.support.BridgeSchematicPlacer"
    code = subprocess.check_output([java_home / "bin/javap", "-p", "-classpath", cache_path(railways), bridge], text=True)
    if "loadSchematicQuiet(net.minecraft.server.level.ServerLevel, net.minecraft.resources.ResourceLocation);" not in code:
        parser.error("recheck BridgeVariants: optional bridge template lookup changed")
    access = "com.vodmordia.railwaysuntold.util.block.ChunkSafeBlockAccess"
    code = subprocess.check_output([java_home / "bin/javap", "-p", "-c", "-classpath", cache_path(railways), access], text=True)
    for method in ("setBlockStateNonBlocking", "setBlockStateWithChunk"):
        body = code.partition(f"boolean {method}(")[2].split("\n\n")[0]
        if "Method setBlockWithBoundaryChecks:" not in body:
            parser.error(f"recheck RailClearing: {method} no longer uses the guarded writer")
    writer = code.partition("boolean setBlockWithBoundaryChecks(")[2].split("\n\n")[0]
    if writer.count("ServerLevel.setBlock:") != 1:
        parser.error("recheck the rail ice cut: expected one guarded level write")
    if "void clearContainerContents(" not in code:
        parser.error("recheck RailClearing before updating Railways Untold")
    code = subprocess.check_output([java_home / "bin/javap", "-p", "-c", "-classpath", cache_path(emoji),
                                    "com.hrznstudio.emojiful.api.Emoji"], text=True)
    load = code.partition("private void loadImage();")[2].split("\n\n")[0]
    if load.count("TextureManager.register:") != 1 or "Minecraft.execute" in load:
        parser.error("recheck Emojiful texture registration before applying EmojiTextures")
    code = subprocess.check_output([java_home / "bin/javap", "-c", "-classpath", cache_path(breeding),
                                    "com.christofmeg.justenoughbreeding.rei.REIUtils"], text=True)
    registration = code.partition("void registerRecipes(")[2].split("\n  public ")[0]
    if registration.count("RecipeManager.getAllRecipesFor:") != 6:
        parser.error("check the six Just Enough Breeding REI lookups before updating AnimalPages")
    if sha256_of(cache_path(rei)) != mod_hashes(rei)["sha256"]:
        parser.error("REI patch does not match pack.lock.json")
    with tempfile.TemporaryDirectory(prefix="wanzi-compat-test-") as temporary:
        work = Path(temporary).resolve()
        classes = work / "classes"
        sources = sorted((TOOL / "src/test/java").rglob("*.java"))
        sources.extend((TOOL / "src/compileOnly/net/minecraft/client").glob("**/sounds/*.java"))
        sources.append(TOOL / "src/compileOnly/com/mojang/blaze3d/audio/Channel.java")
        dependencies.append(anchors[0])
        compile_path = os.pathsep.join(map(os.fspath, (mod, *dependencies)))
        runtime_path = os.pathsep.join(map(os.fspath, (classes, mod, *dependencies)))
        subprocess.run([javac, "--release", "21", "-proc:none", "-encoding", "UTF-8",
                        "-classpath", compile_path, "-d", classes, *sources], cwd=work, check=True)
        subprocess.run([java, "-classpath", runtime_path, "wanzi.compat.mixin.MusicStartTest"], cwd=work, check=True)
        subprocess.run([java, "-classpath", runtime_path, "wanzi.compat.FountainTimingTest"], cwd=work, check=True)
        subprocess.run([java, "-classpath", runtime_path, "wanzi.compat.StationTitleTest"], cwd=work, check=True)
        args_file = patched_jar(libraries, "server").with_name("unix_args.txt")
        legacy, = (line.split("=", 1)[1] for line in args_file.read_text().splitlines()
                   if line.startswith("-DlegacyClassPath="))
        game_path = legacy.replace("libraries/", f"{libraries}/")
        subprocess.run([java, "-classpath", runtime_path + os.pathsep + game_path, "wanzi.compat.IceSpikeTest"],
                       cwd=work, check=True)
        subprocess.run([java, "-classpath", runtime_path, "wanzi.compat.CarolScoreTest"], cwd=work, check=True)
        subprocess.run([java, "-classpath", runtime_path, "SeaBunnyCoremodTest",
                        mod, *map(cache_path, inputs), *anchors, *scripts.values()], cwd=work, check=True)

        rebuilt = work / "rei.jar"
        subprocess.run([java, "-classpath", compile_path, ROOT / rei_tool, cache_path(original), rebuilt],
                       cwd=work, check=True)
        with ZipFile(rebuilt) as actual, ZipFile(cache_path(rei)) as expected:
            if actual.namelist() != expected.namelist() or any(
                    actual.read(name) != expected.read(name) for name in expected.namelist()):
                parser.error("rebuilt REI contents differ from the locked client patch")
        print("REI patch matches the locked client JAR contents")


if __name__ == "__main__":
    main()
