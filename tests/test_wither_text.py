import json
from pathlib import Path
import unittest

from tools.wither_text import TEXT_KEYS, translate


class WitherTextTests(unittest.TestCase):
    def test_all_keys_have_translations(self):
        root = Path(__file__).resolve().parents[1]
        path = root / "translations/zh_cn/assets/wither/lang/zh_cn.json"
        lang = json.loads(path.read_text(encoding="utf-8"))
        self.assertEqual(set(TEXT_KEYS.values()), set(lang))
        self.assertTrue(all(lang.values()))

    def test_only_public_text_changes(self):
        name = "data/wither/function/stats/show.mcfunction"
        command = 'tellraw @a [{"text":" Time: ","color":"gray"},{"text":" "}]'
        menu = "data/wither/function/wither/toggle/toggle.mcfunction"
        files = {name: command, menu: command, "data/other/file.json": command}
        translate(files)
        self.assertEqual(files[menu], command)
        self.assertEqual(files["data/other/file.json"], command)
        self.assertEqual(json.loads(files[name].removeprefix("tellraw @a ")), [
            {"translate": "wanzi.wither.time", "fallback": " Time: ", "color": "gray"},
            {"text": " "},
        ])
        previous = files.copy()
        translate(files)
        self.assertEqual(files, previous)

    def test_bare_entity_name(self):
        name = "data/wither/function/wither/passive/skull_black.mcfunction"
        files = {name: '''CustomName:'"wither skull"' '''}
        translate(files)
        self.assertEqual(files[name], '''CustomName:'{"translate":"wanzi.wither.skull","fallback":"wither skull"}' ''')

    def test_trophy_preserves_snbt_quotes(self):
        name = "data/wither/function/nether_star/trophy.mcfunction"
        files = {name: r'''['{"text":"Wither\'s Wrath"}']'''}
        translate(files)
        self.assertEqual(files[name], r'''['{"translate":"wanzi.wither.trophy.name","fallback":"Wither\'s Wrath"}']''')
