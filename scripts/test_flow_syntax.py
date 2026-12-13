import unittest
from check_c4x_syntax import relationship_lines


class FlowArrows(unittest.TestCase):
    def test_continuations_and_relationships(self):
        header = 'System(a, "A")\nSystem(b, "B")\na --> b\n'
        for route in ['a -> b\n  -> a', '\n a ->\n b -> a', 'a -> (a & b) -> a']:
            source = header + 'flow trip "Journey 🚂" ' + route
            checked = '\n'.join(relationship_lines(source))
            self.assertEqual(checked, header + 'flow trip "Journey 🚂" ' + route.replace('->', '  '))
            self.assertEqual(relationship_lines(source + '\nb -> a')[-1], 'b -> a')


if __name__ == '__main__':
    unittest.main()
