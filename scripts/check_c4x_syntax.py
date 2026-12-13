import re
import sys
import os
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
# Source ranges use UTF-16 offsets. Slice in Node so non-BMP names retain
# their positions. A parse error leaves the original arrow checks intact.
MASK_FLOWS = r"""
const { c4xParser } = require('./src/parser/C4XParser');
const source = require('node:fs').readFileSync(0, 'utf8');
let flows;
try {
    flows = c4xParser.parse(source).flows ?? [];
} catch (error) {
    if (error.name !== 'C4XParseError') throw error;
    flows = [];
}
let offset = 0;
const parts = [];
for (const { range } of flows) {
    parts.push(source.slice(offset, range.start.offset),
        source.slice(range.start.offset, range.end.offset).replace(/->/g, '  '));
    offset = range.end.offset;
}
process.stdout.write(parts.join('') + source.slice(offset));
"""


def relationship_lines(block):
    if not re.search(r'(?<![-=.])->', block) or 'flow' not in block:
        return block.split('\n')
    result = subprocess.run(
        ['node', '-r', './scripts/register-unit-ts.js', '-e', MASK_FLOWS],
        cwd=ROOT, input=block, text=True, stdout=subprocess.PIPE, check=True,
    )
    return result.stdout.split('\n')



def check_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    lines = content.split('\n')
    in_c4x_block = False
    errors = []
    block_start = 0
    arrows = []

    for i, line in enumerate(lines):
        if not in_c4x_block and line.strip().startswith('```c4x'):
            block_start = i + 1
            end = next((j for j in range(block_start, len(lines))
                        if lines[j].strip().startswith('```')), len(lines))
            arrows = relationship_lines('\n'.join(lines[block_start:end]))
            in_c4x_block = True
            continue
        if line.strip().startswith('```'):
            in_c4x_block = False
            continue

        if in_c4x_block:
            # Check 1: Invalid Arrow '->' (but allow '-->', '==>', '-.->')
            if not line.strip().startswith('%%') and re.search(r'(?<![-=.])->', arrows[i - block_start]):
                errors.append((i+1, "Invalid Arrow: Found '->'. Use '-->'."))

            # Check 2: Invalid Subgraph 'subgraph ID[Label]'
            if 'subgraph' in line and '[' in line and ']' in line:
                if not 'subgraph' in line: # partial check
                     pass
                # strict regex for subgraph ID[
                if re.search(r'subgraph\s+\w+\[', line):
                     errors.append((i+1, "Invalid Subgraph: Found 'subgraph ID[...]'. Use 'subgraph ID {'."))

            # Check 3: Invalid Element Type 'Container Db'
            if 'Container Db' in line:
                errors.append((i+1, "Invalid Type: Found 'Container Db'. Use 'Container'."))

            # Check 4: Invalid Sprite Syntax (e.g. =,="icon" or sprite="icon")
            # Correct strict syntax: $sprite="name"

            # Detect hallucination: ="value" without $sprite
            if re.search(r'\s+=\"[^\"]+\"', line) and '$' not in line:
                 errors.append((i+1, "Invalid Attribute: Found '=\"value\"'. Did you mean '$sprite=\"value\"'?"))

            # Detect "sprite=" without $
            # Use negative lookbehind (?<!\$) to ignore if already prefixed
            if re.search(r'(?<!\$)\bsprite=\"', line):
                 errors.append((i+1, "Invalid Sprite: Found 'sprite=\"'. Use '$sprite=\"'."))

            # Check 5: Invalid Comments '//' (C4X/Mermaid uses '%%')
            if re.search(r'^\s*//', line):
                 errors.append((i+1, "Invalid Comment: Found '//'. Use '%%' for C4X comments."))

    return errors

def main():
    files = sys.argv[1:]
    has_error = False
    for filepath in files:
        if not os.path.isfile(filepath):
            continue
        errors = check_file(filepath)
        if errors:
            has_error = True
            print(f"📄 {filepath}:")
            for line_num, msg in errors:
                print(f"  Line {line_num}: {msg}")
            print("")

    if not has_error:
        print("✅ No C4X syntax errors found.")
    else:
        sys.exit(1)

if __name__ == "__main__":
    main()
