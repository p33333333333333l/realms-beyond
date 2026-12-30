import copy
import unittest

from railway.check import verify, verify_track_ticks


class RailServiceTest(unittest.TestCase):
    def setUp(self):
        self.before = {
            'DimensionPalette': [{'Id': 'minecraft:overworld'}],
            'Trains': [{'Id': [1], 'Graph': [7], 'Station': [1], 'Derailed': False,
                        'Speed': 0, 'TargetSpeed': 0, 'Navigation': {}}],
            'RailGraphs': [{'Id': [7], 'Points': {
                'create:station': [{'Id': [i], 'Name': '同名站', 'BlockEntityPos': [i, 64, 2],
                                    'BlockEntityDimension': 0} for i in range(4)],
                'create:signal': [{'Id': [10], 'Edge': [{'D': 0}, {'D': 0}]}],
            }}],
        }
        self.after = copy.deepcopy(self.before)
        self.points = self.after['RailGraphs'][0]['Points']

    def test_station_id_must_resolve_on_each_trains_graph(self):
        for data in (self.before, self.after):
            data['Trains'][0]['Station'] = [9]
            data['RailGraphs'].append({'Id': [8], 'Points': {'create:station': [
                dict(self.points['create:station'][0], Id=[9], Name='远站')]}})
        with self.assertRaisesRegex(ValueError, '站台'):
            verify(self.before, self.after, destination='同名站')

    def test_both_snapshots_require_one_parked_train(self):
        train = self.before['Trains'][0]
        for trains in ([], [train, dict(train, Id=[5])], [dict(train, Id=[2])], [dict(train, Station=[3])],
                       [dict(train, Speed=0.25)], [dict(train, TargetSpeed=-0.5)],
                       [dict(train, Navigation={'Destination': [2]})], [dict(train, Derailed=True)]):
            changed = dict(self.before, Trains=trains)
            for before, after in ((changed, self.after), (self.before, changed)):
                with self.subTest(trains=trains, first=before is changed), self.assertRaises(ValueError):
                    verify(before, after)

    def test_route_to_one_platform_is_not_enough(self):
        self.points['create:station'] = self.points['create:station'][:2]
        with self.assertRaisesRegex(ValueError, '站台'):
            verify(self.before, self.after)

    def test_disconnected_platform(self):
        point = self.points['create:station'].pop()
        self.after['RailGraphs'].append({'Id': [8], 'Points': {'create:station': [point]}})
        with self.assertRaisesRegex(ValueError, '站台'):
            verify(self.before, self.after)

    def test_signal_replaced(self):
        self.points['create:signal'] = [{'Id': [11]}]
        with self.assertRaisesRegex(ValueError, '信号'):
            verify(self.before, self.after)

    def test_graph_merged(self):
        self.after['Trains'][0]['Graph'] = self.after['RailGraphs'][0]['Id'] = [8]
        self.points['create:signal'].append({'Id': [11]})
        self.assertEqual(verify(self.before, self.after), (4, 2))

    def test_signal_detached_from_main_line(self):
        signal = self.points['create:signal'].pop()
        self.after['RailGraphs'].append({'Id': [9], 'Points': {'create:signal': [signal]}})
        with self.assertRaisesRegex(ValueError, '信号'):
            verify(self.before, self.after)

    def test_signal_mount_missing_with_id_preserved(self):
        self.before['RailGraphs'][0]['Points']['create:signal'][0]['Tiles1'] = [{'Pos': [1, 64, 2]}]
        with self.assertRaisesRegex(ValueError, '信号'):
            verify(self.before, self.after)

    def test_dimension_zero_is_not_always_overworld(self):
        self.after['DimensionPalette'].insert(0, {'Id': 'minecraft:the_nether'})
        with self.assertRaisesRegex(ValueError, '站台'):
            verify(self.before, self.after)

    def test_invalid_dimension_never_indexes_from_the_end(self):
        for index in (-1, 1):
            self.points['create:station'][0]['BlockEntityDimension'] = index
            with self.subTest(index=index), self.assertRaisesRegex(ValueError, '维度'):
                verify(self.before, self.after)

    def test_palette_reordered_between_snapshots(self):
        self.after['DimensionPalette'].insert(0, {'Id': 'minecraft:the_nether'})
        for station in self.points['create:station']:
            station['BlockEntityDimension'] = 1
        edge = self.points['create:signal'][0]['Edge']
        for end in edge:
            end['D'] = 1
        self.assertEqual(verify(self.before, self.after), (4, 1))
        edge[0]['D'] = 0
        with self.assertRaisesRegex(ValueError, '信号'):
            verify(self.before, self.after)

    def test_signal_cannot_move_dimensions(self):
        self.after['DimensionPalette'].append({'Id': 'minecraft:the_nether'})
        for end in self.points['create:signal'][0]['Edge']:
            end['D'] = 1
        with self.assertRaisesRegex(ValueError, '信号'):
            verify(self.before, self.after)

    def test_pending_track_update_at_view_edge(self):
        chunk = {'xPos': 48, 'zPos': -160, 'Status': 'minecraft:full', 'block_ticks': [{'i': 'minecraft:water'}]}
        verify_track_ticks(chunk, 48, -160)
        with self.assertRaisesRegex(ValueError, '完整区块'):
            verify_track_ticks(chunk, 49, -160)
        chunk['block_ticks'].append({'i': 'create:track', 'x': 770, 'y': 74, 'z': -2559, 't': -199})
        with self.assertRaisesRegex(ValueError, '铁轨待更新'):
            verify_track_ticks(chunk, 48, -160)

    def test_empty_one_block_bridge(self):
        self.after['RailGraphs'][0]['Nodes'] = []
        with self.assertRaises(ValueError):
            verify(self.before, self.after, (1, 70, 1, 2, 2))

    def test_straight_bridge_needs_both_connected_tracks(self):
        def node(x, z, *targets):
            return {'Location': {'D': 0, 'Pos': [2*x, 188, 2*z]}, 'Connections': [{'To': i} for i in targets]}

        nodes = [node(384, 1021, 1), node(1296, 1933, 0),
                 node(368, 1011, 3), node(768, 1411, 2), node(1280, 1923)]
        self.after['RailGraphs'][0]['Nodes'] = nodes
        bridge = (384, 94, 1024, 1280, 1920)
        with self.assertRaisesRegex(ValueError, '断轨'):
            verify(self.before, self.after, bridge)
        nodes[3]['Connections'].append({'To': 4})
        with self.assertRaisesRegex(ValueError, '断轨'):
            verify(self.before, self.after, bridge)
        nodes[4]['Connections'].append({'To': 3})
        self.assertEqual(verify(self.before, self.after, bridge), (4, 1))

        nodes[3]['Connections'][-1]['To'] = -1
        with self.assertRaisesRegex(ValueError, '节点'):
            verify(self.before, self.after, bridge)
        nodes[3]['Connections'][-1]['To'] = 4
        for node in (0, 1):
            with self.subTest(curve=node):
                nodes[node]['Connections'][0]['EdgeData'] = {'Starts': []}
                with self.assertRaisesRegex(ValueError, '断轨'):
                    verify(self.before, self.after, bridge)
                del nodes[node]['Connections'][0]['EdgeData']
        self.after['DimensionPalette'].insert(0, {'Id': 'minecraft:the_end'})
        for station in self.points['create:station']:
            station['BlockEntityDimension'] = 1
        for end in self.points['create:signal'][0]['Edge']:
            end['D'] = 1
        with self.assertRaisesRegex(ValueError, '断轨'):
            verify(self.before, self.after, bridge)
        for node in nodes:
            node['Location']['D'] = 1
        self.assertEqual(verify(self.before, self.after, bridge), (4, 1))

    def test_northern_diagonal_gap_on_one_track(self):
        def node(x, z, *targets):
            return {'Location': {'D': 0, 'Pos': [2*x, 166, 2*z]}, 'Connections': [{'To': i} for i in targets]}

        nodes = [node(1904, -6258, 1), node(1934, -6288, 0), node(1936, -6290, 3),
                 node(2064, -6418, 2), node(1904, -6252, 5), node(2064, -6412, 4)]
        self.after['RailGraphs'][0]['Nodes'] = nodes
        bridge = (1920, 83, -6271, 2048, -6399)
        with self.assertRaisesRegex(ValueError, 'X=1934'):
            verify(self.before, self.after, bridge)
        nodes[1]['Connections'].append({'To': 2})
        nodes[2]['Connections'].append({'To': 1})
        self.assertEqual(verify(self.before, self.after, bridge), (4, 1))

    def test_bridge_check_protects_unconnected_stations(self):
        self.before['RailGraphs'].append({'Id': [9], 'Points': {
            'create:station': [{'Id': [8], 'Name': '远站', 'BlockEntityPos': [6, 80, 2],
                                'BlockEntityDimension': 0}],
        }})
        with self.assertRaisesRegex(ValueError, '站台'):
            verify(self.before, self.after, (384, 94, 1024, 1280, 1920))

    def test_destination_requires_all_its_platforms_and_signals_on_main(self):
        branch = {'create:station': [dict(self.points['create:station'][0], Id=[i], Name='新田站',
                                         BlockEntityPos=[i, 79, 579]) for i in range(4, 8)],
                  'create:signal': [{'Id': [11], 'Tiles1': [{'Pos': [6, 80, 2]}]}]}
        self.before['RailGraphs'].append({'Id': [9], 'Points': copy.deepcopy(branch)})
        self.after['RailGraphs'].append({'Id': [9], 'Points': branch})
        with self.assertRaisesRegex(ValueError, '新田站'):
            verify(self.before, self.after, destination='新田站')
        self.points['create:station'].extend(branch.pop('create:station'))
        with self.assertRaisesRegex(ValueError, '信号'):
            verify(self.before, self.after, destination='新田站')
        self.points['create:signal'].extend(branch.pop('create:signal'))
        self.assertEqual(verify(self.before, self.after, destination='新田站'), (8, 2))
        with self.assertRaisesRegex(ValueError, '未登记'):
            verify(self.before, self.after, destination='不存在的站')

    def test_joined_destination_still_needs_the_turnback(self):
        with self.assertRaisesRegex(ValueError, '平野站'):
            verify(self.before, self.after, destination='同名站', via='平野站')
        for i, (x,z) in enumerate([(2455,1344),(2455,1350),(2536,1344),(2536,1350)]):
            self.points['create:station'].append(dict(self.points['create:station'][0], Id=[i+12],
                Name='平野站' if i<2 else 'Track Station', BlockEntityPos=[x,74,z]))
            if i<3:
                with self.assertRaisesRegex(ValueError, '平野站'):
                    verify(self.before, self.after, destination='同名站', via='平野站')
        self.assertEqual(verify(self.before, self.after, destination='同名站', via='平野站'), (8, 1))
        self.points['create:station'][-1]['BlockEntityPos'] = [2536,75,1350]
        with self.assertRaisesRegex(ValueError, '平野站'):
            verify(self.before, self.after, destination='同名站', via='平野站')


class XintianTest(unittest.TestCase):
    def setUp(self):
        from railway.xintian import OLD, packed
        self.points = [(0,)*6]*3 + list(map(packed, OLD)) + [(1,)*6]
        self.route = {'edgeKey': 1872576469373289850, 'tier': 0, 'reached': True,
                      'wp': sum(self.points, ())}
        self.data = {'step': 64, 'routes': [self.route], 'foreignRoutes': [],
                     'doneSegments': [], 'stationExitRepairs': []}

    def test_only_replace_the_unbuilt_bend(self):
        from railway.xintian import plan
        route, points = plan(self.data)
        self.assertIs(route, self.route)
        self.assertEqual(points[:4], self.points[:4])
        self.assertEqual(points[4:6], [(4416, 2944, 156, 49, 69, 46), (4352, 3008, 156, 81, 68, 47)])
        self.assertEqual(points[6:], self.points[5:])
        route['wp'] = sum(points, ())
        with self.assertRaisesRegex(ValueError, '已绕行'):
            plan(self.data)

    def test_reject_shared_or_finished_rail(self):
        from railway.xintian import plan
        self.data['doneSegments'] = [68, 46, 78, 70, 45, 78]
        with self.assertRaisesRegex(ValueError, '施工记录'):
            plan(self.data)
        self.data['doneSegments'] = []
        self.data['routes'].append({'edgeKey': 0, 'wp': [4352, 3008, 156, 81, 68, 47]})
        with self.assertRaisesRegex(ValueError, '共用'):
            plan(self.data)
