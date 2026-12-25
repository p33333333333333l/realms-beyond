import copy
import unittest

from railway.check import verify


class RailServiceTest(unittest.TestCase):
    def setUp(self):
        self.before = {
            'Trains': [{'Id': [1], 'Graph': [7], 'Station': [1], 'Derailed': False}],
            'RailGraphs': [{'Id': [7], 'Points': {
                'create:station': [{'Id': [i], 'Name': '同名站', 'BlockEntityPos': [i, 64, 2],
                                    'BlockEntityDimension': 0} for i in range(4)],
                'create:signal': [{'Id': [10]}],
            }}],
        }
        self.after = copy.deepcopy(self.before)
        self.points = self.after['RailGraphs'][0]['Points']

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
