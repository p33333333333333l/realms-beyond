import json
import shutil
import unittest

from tools.compat_assets import ANGEL, DRINK_PREFIX, POTIONS, WIND, WIND_MODEL, generate


@unittest.skipUnless(shutil.which('node'), 'Node.js is required for the KubeJS callback fixture')
class CompatAssetsTests(unittest.TestCase):
    def test_light_gray_candle_uses_vanilla_ultra_only_when_missing(self):
        source = 'minecraft:textures/block/candle_s.png'
        target = 'minecraft:textures/block/light_gray_candle_s.png'
        pixels = [137, 80, 78, 71, 0, 255]
        ultra = ('file/Vanilla_Ultra_1.0.1.zip', {source: pixels})
        self.assertEqual(generate([ultra]), {target: pixels})
        self.assertEqual(generate([ultra, ('file/custom.zip', {target: [1]})]), {})
        self.assertEqual(generate([('file/custom.zip', {source: pixels})]), {})

    def test_drink_changes_only_invalid_rotations_and_respects_pack_priority(self):
        bad, legal, hidden = (DRINK_PREFIX + name + '.json' for name in ('bad', 'legal', 'hidden'))
        original = {'textures': {'body': '#b'}, 'elements': [
            {'rotation': {'axis': 'x', 'angle': -17.5, 'rescale': True}},
            {'rotation': {'axis': 'z', 'angle': 45}}, {'name': 'no rotation'},
        ]}
        expected = json.loads(json.dumps(original))
        expected['elements'][0]['rotation']['angle'] = -22.5
        base = ('file/' + POTIONS, {bad: json.dumps(original), legal: json.dumps(expected), hidden: json.dumps(original)})
        result = generate([base, ('file/higher.zip', {hidden: '{}'})])
        self.assertEqual({loc: json.loads(text) for loc, text in result.items()}, {bad: expected})
        self.assertEqual(generate([('file/not-the-installed-pack.zip', base[1])]), {})

    def test_wind_preserves_turn_and_uvs_with_legal_residual(self):
        original = {'textures': {'core': 'foo:animated'}, 'display': {'foo': 1}, 'elements': [{
            'from': [6, 0, 9], 'to': [8, 2, 11], 'rotation': {'x': 0, 'y': 110, 'z': 0, 'origin': [8, 0, 8]},
            'faces': {
                'north': {'cullface': 'north', 'texture': '#core', 'uv': [0, 0, 1, 2]},
                'up': {'texture': '#core', 'uv': [6, 2, 8, 3]},
                'down': {'texture': '#core', 'rotation': 90, 'uv': [2, 2, 3, 3]},
            },
        }]}
        result = json.loads(generate([('file/' + WIND, {WIND_MODEL: json.dumps(original)})])[WIND_MODEL])
        self.assertEqual(result['textures'], original['textures'])
        self.assertEqual(result['display'], original['display'])
        self.assertEqual(result['elements'], [{
            'from': [9, 0, 8], 'to': [11, 2, 10], 'rotation': {'axis': 'y', 'angle': 22.5, 'origin': [8, 0, 8]},
            'faces': {
                'west': {'cullface': 'west', 'texture': '#core', 'uv': [0, 0, 1, 2]},
                'up': {'texture': '#core', 'rotation': 270, 'uv': [6, 2, 8, 3]},
                'down': {'texture': '#core', 'rotation': 180, 'uv': [2, 2, 3, 3]},
            },
        }])

    def test_balloon_bakes_half_turn_before_residual_rotation(self):
        path = 'create_things_and_misc:models/custom/blazeblock.json'
        model = {'elements': [{
            'from': [2, 0, 3], 'to': [4, 2, 5], 'rotation': {'axis': 'y', 'angle': 135, 'origin': [8, 0, 8]},
            'faces': {'north': {'texture': '#fin'}, 'up': {'texture': '#fin', 'rotation': 90}},
        }]}
        base = ('mod_resources', {path: json.dumps(model)})
        result = json.loads(generate([base])[path])
        self.assertEqual(result['elements'], [{
            'from': [12, 0, 11], 'to': [14, 2, 13], 'rotation': {'axis': 'y', 'angle': -45, 'origin': [8, 0, 8]},
            'faces': {'south': {'texture': '#fin'}, 'up': {'texture': '#fin', 'rotation': 270}},
        }])
        self.assertEqual(generate([base, ('file/higher.zip', base[1])]), {})
        self.assertEqual(generate([('mod_resources', {path: json.dumps(result)})]), {})

    def test_dolls_keep_faces_and_bind_only_their_own_missing_texture(self):
        doll = 'kaleidoscope_doll:block/doll/doll_280'
        path = 'kaleidoscope_doll:models/block/doll/doll_280.json'
        model = {'textures': {'1': doll, 'particle': 'block/white_wool'},
                 'elements': [{'faces': {'up': {'texture': '#missing', 'uv': [0, 1, 2, 3]}}}]}
        base = ('mod_resources', {path: json.dumps(model)})
        result = generate([base])
        self.assertEqual(generate([base, ('file/user.zip', base[1])]), {})
        self.assertEqual(generate([('mod_resources', result)]), {})
        model['textures']['missing'] = doll
        self.assertEqual(json.loads(result[path]), model)
        del model['textures']['missing']
        model['textures']['1'] = 'other:atlas'
        self.assertEqual(generate([('mod_resources', {path: json.dumps(model)})]), {})

    def test_factory_redirects_only_wrong_fluid_particles(self):
        source, expected = {}, {}
        for fluid in ('sweet_berries_jam', 'glow_berries_jam', 'nectar', 'spread'):
            path = f'create_factory:models/block/{fluid}.json'
            source[path] = json.dumps({'textures': {'particle': f'create_factory:blocks/{fluid}_still'}})
            expected[path] = {'textures': {'particle': f'create_factory:fluid/{fluid}_still'}}
        base = ('mod/create_factory', source)
        self.assertEqual({k: json.loads(v) for k, v in generate([base]).items()}, expected)
        self.assertEqual(generate([base, ('file/custom.zip', source)]), {})
        self.assertEqual(generate([('mod_resources', {path: '{"textures":{"particle":"custom:nectar"}}'})]), {})

    def test_snail_holds_last_hide_position_without_changing_valid_data(self):
        path = 'crittersandcompanions:animations/entity/baby_snail.animation.json'
        pose = {'position': {'vector': ['easeInOutSine'] * 3}, 'scale': {'vector': [1, 1, 1]}}
        end = {'vector': [0, -0.6, -0.6], 'easing': 'easeInOutSine'}
        clips = {'sit': {'bones': {'body': pose}}, 'hide': {'animation_length': 0.2083, 'bones': {
            'body': {'position': {'0.2083': end}, 'scale': {'0.2083': {'vector': [0, 0, 0]}}},
        }}}
        base = ('mod_resources', {path: json.dumps({'animations': clips})})
        result = generate([base])
        pose['position']['vector'] = end['vector']
        self.assertEqual(json.loads(result[path]), {'animations': clips})
        self.assertEqual(generate([('mod_resources', result)]), {})
        self.assertEqual(generate([base, ('file/custom.zip', base[1])]), {})

    def test_only_bumblebees_use_the_active_bee_textures(self):
        bee = 'minecraft:textures/entity/bee/bee'
        variant = 'nomansland:textures/entity/mob_variants/bee/'
        states = ('', '_nectar', '_angry', '_angry_nectar', '_stinger')
        vanilla = {f'{bee}{state}.png': [i] for i, state in enumerate(states)}
        mod = {f'{variant}{name}{state}.png': [10] for name in ('bumblebee', 'carpenter_bee') for state in states}
        expected = {k.replace(bee, variant + 'bumblebee'): v for k, v in vanilla.items()}
        packs = [('vanilla', vanilla), ('mod_resources', mod)]
        self.assertEqual(generate(packs), expected)
        self.assertEqual(generate(packs[:1]), {})
        self.assertEqual(generate(packs[1:]), {})
        custom = {bee + '.png': [20], variant + 'bumblebee_angry.png': [30]}
        expected[variant + 'bumblebee.png'] = [20]
        del expected[variant + 'bumblebee_angry.png']
        self.assertEqual(generate(packs + [('file/custom.zip', custom)]), expected)

    def test_only_alias_missing_sounds_from_original_packs(self):
        clock = 'clockwork:sounds/clockwork_crossbow_barrel_loading_'
        music = 'minecraft:sounds/music/game/'
        names = {'hal2': 'living_mice', 'hal3': 'haggstrom', 'piano3': 'mice_on_venus'}
        sounds = {f'{clock}{i}.ogg': [i] for i in range(1, 5)}
        tracks = {music + name + '.ogg': [i] for i, name in enumerate(names.values())}
        expected = {k.replace('crossbow_barrel', 'barrel_crossbow'): v for k, v in sounds.items()}
        expected.update({music + old + '.ogg': tracks[music + new + '.ogg'] for old, new in names.items()})
        packs = [('vanilla', tracks), ('mod_resources', sounds)]
        self.assertEqual(generate(packs), expected)
        self.assertEqual(generate(packs + [('file/custom.zip', expected)]), {})
        self.assertEqual(generate([('file/custom.zip', {**sounds, **tracks})]), {})

    def test_angel_precedence_and_only_failed_expression_changes(self):
        flight = '(!query.is_on_ground && !query.is_in_water && !query.is_riding)'
        source = {'animations': {'flight': ['(-7.5+(1-0.7)*ysm.head_pitch))+(ctrl.elytra_fly==true?-30:0)',
                                            'ctrl.elytra_fly == true ? 1 : 0', 'ysm.head_yaw']}}
        base = ('mod_resources', {ANGEL: json.dumps(source)})
        self.assertEqual(json.loads(generate([base])[ANGEL])['animations']['flight'], [
            '(-7.5+(1-0.7)*ysm.head_pitch)+(' + flight + '?-30:0)',
            flight + ' ? 1 : 0', 'ysm.head_yaw',
        ])
        self.assertEqual(generate([base, ('file/higher.zip', {ANGEL: '{"animations":{}}'})]), {})

    def test_angel_keeps_valid_nested_expression_in_custom_pack(self):
        nested = '(1+(-7.5+(1-0.7)*ysm.head_pitch))+(ctrl.elytra_fly==true?-30:0)'
        custom = json.dumps({'animations': {'flight': [nested]}})
        self.assertEqual(generate([('mod_resources', {ANGEL: '{}'}), ('file/custom.zip', {ANGEL: custom})]), {})
        patched = json.loads(generate([('mod/promaid', {ANGEL: custom})])[ANGEL])
        self.assertTrue(patched['animations']['flight'][0].startswith('(1+(-7.5+(1-0.7)*ysm.head_pitch))+'))


if __name__ == '__main__':
    unittest.main()
