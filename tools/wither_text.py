"""Localize public text components from ImHer0's Wither's Wrath 1.17.1."""

import re

# Keep the original SNBT escaping inside single-quoted strings (trophy lore).
TEXT_KEYS = {
    "Swift Wrath": "wanzi.wither.swift_wrath",
    "Defeat the Wither's Wrath in under 5 minutes": "wanzi.wither.swift_wrath.desc",
    "Untouchable": "wanzi.wither.untouchable",
    "Defeat the Wither's Wrath without anyone in the fight dying": "wanzi.wither.untouchable.desc",
    "Soul Siphon": "wanzi.wither.soul_siphon",
    "Witherbound": "wanzi.wither.witherbound",
    "[ᴡɪᴛʜᴇʀ'ꜱ ᴡʀᴀᴛʜ] ": "wanzi.wither.prefix",
    "ᴛʜᴇ ᴘᴀᴄᴋ ᴡᴀꜱ (ʀᴇ)ʟᴏᴀᴅᴇᴅ ᴡʜɪʟᴇ ᴀ ᴡɪᴛʜᴇʀ ᴡᴀꜱ ᴀʟɪᴠᴇ... ᴋɪʟʟɪɴɢ ɪᴛ!!!": "wanzi.wither.reload",
    "ᴡɪᴛʜᴇʀᴇᴅ ʀᴏꜱᴇ": "wanzi.wither.trophy",
    "Trophy for defeating": "wanzi.wither.trophy.desc",
    "the ": "wanzi.wither.trophy.source",
    "Wither\\'s Wrath": "wanzi.wither.trophy.name",
    " Best: ": "wanzi.wither.best",
    " HP": "wanzi.wither.hp",
    " deaths)": "wanzi.wither.deaths",
    "ꜰɪɢʜᴛ ʀᴇᴘᴏʀᴛ": "wanzi.wither.report",
    " Time: ": "wanzi.wither.time",
    "   Deaths: ": "wanzi.wither.total",
    " Damage dealt:": "wanzi.wither.damage",
    " ★ New best time!": "wanzi.wither.record",
    "The Wither is enraged!": "wanzi.wither.enraged",
    "There can only be ": "wanzi.wither.single",
    "ONE": "wanzi.wither.one",
    "The Wither has vanished...": "wanzi.wither.vanished",
    "Hollow Bulwark": "wanzi.wither.bone_knight",
    "Harbinger of Ash": "wanzi.wither.death_rider",
    "Nightmare": "wanzi.wither.steed",
    "The Withered Magus": "wanzi.wither.hexbinder",
    "The Grave Shade": "wanzi.wither.shade_reaper",
    "The Soulpiercer": "wanzi.wither.soul_archer",
    "Triskull, the Three-Mawed": "wanzi.wither.triskull",
    "burst wither skulls": "wanzi.wither.burst",
    "Homing Skull": "wanzi.wither.homing",
    "The Wither": "wanzi.wither.boss",
    "The Wither\\'s Charged Attack": "wanzi.wither.charge",
    "the Wither\\'s Instability": "wanzi.wither.instability",
    "the Wither\\'s Wrath": "wanzi.wither.wrath",
    "Wither Bomb": "wanzi.wither.bomb",
    "Wither Missile": "wanzi.wither.missile",
    "wither nuke": "wanzi.wither.nuke",
    "Wither Nuke": "wanzi.wither.nuke",
    "wither skull": "wanzi.wither.skull",
    "wither spin": "wanzi.wither.spin",
}


def _component(match: re.Match[str]) -> str:
    text = match[1]
    key = TEXT_KEYS.get(text)
    if key is None:
        return match[0]
    fields = f'"translate":"{key}","fallback":"{text}"'
    if match[0].startswith("CustomName:"):
        return "CustomName:'{" + fields + "}'"
    return fields


def translate(files: dict[str, str]) -> None:
    """Keep commands, styling, scores and non-Chinese display text intact."""
    for name, source in files.items():
        if not (name.startswith("data/wither/") or name == "assets/minecraft/items/wither_rose.json"):
            continue
        if "/toggle/" in name or name.endswith("/config.mcfunction"):
            continue
        updated = re.sub(r'"text"\s*:\s*"([^"]+)"', _component, source)
        # Some names shown in death messages are bare JSON strings in SNBT.
        updated = re.sub(r"""CustomName:'"([^"]+)"'""", _component, updated)
        if updated != source:
            files[name] = updated
