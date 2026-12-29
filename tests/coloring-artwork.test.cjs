const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const ts = require('typescript');

const source = fs.readFileSync(path.join(__dirname, '../src/components/ColoringArtwork.tsx'), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
}).outputText;
const element = (type, props, key) => ({ type, props, key });
const dependencies = {
  react: { Fragment: 'Fragment', useMemo: (build) => build() },
  'react/jsx-runtime': { Fragment: 'Fragment', jsx: element, jsxs: element },
  'react-native-skia': {
    Group: 'Group',
    Path: 'Path',
    PathVerb: { Move: 0, Line: 1, Close: 5 },
  },
};
const testExports = {};
vm.runInNewContext(compiled, {
  exports: testExports,
  require: (name) => {
    assert.ok(name in dependencies, `Unexpected dependency: ${name}`);
    return dependencies[name];
  },
});

const region = (id, kind, commands) => ({
  id,
  kind,
  path: { toCmds: () => commands },
});

test('only closed fill paths erase previous artwork inside an isolated layer', () => {
  const regions = [
    region('closed', 'fill', [[0, 0, 0], [1, 1, 1], [5]]),
    region('open', 'fill', [[0, 0, 0], [1, 1, 1]]),
    region('mixed', 'fill', [[0, 0, 0], [5], [0, 1, 1], [1, 2, 2]]),
    region('line', 'line', [[0, 0, 0], [1, 1, 1], [5]]),
    region('ink', 'ink', [[0, 0, 0], [5]]),
    region('multiple', 'fill', [[0, 0, 0], [5], [0, 1, 1], [5]]),
    region('empty', 'fill', []),
  ];
  const artwork = testExports.ColoringArtwork({ regions, color: '#123456', lineWidth: 7, outlineWidth: 6 });
  assert.equal(artwork.type, 'Group');
  assert.equal(artwork.props.layer, true);
  const children = artwork.props.children.map((fragment) => fragment.props.children);
  assert.equal(children[0][0].props.blendMode, 'dstOut');
  assert.equal(children[1][0], false);
  assert.equal(children[2][0], false);
  assert.equal(children[3][0], false);
  assert.equal(children[4][0], false);
  assert.equal(children[5][0].props.blendMode, 'dstOut');
  assert.equal(children[6][0], false);
  assert.equal(children[3][1].props.strokeWidth, 7);
  assert.equal(children[4][1].props.children[0].props.style, undefined);
});

test('eye highlights are painted white over the ink', () => {
  const shine = { toCmds: () => [] };
  const regions = [{ ...region('eye', 'ink', [[0, 0, 0], [5]]), shine }, region('dot', 'ink', [[0, 0, 0], [5]])];
  const artwork = testExports.ColoringArtwork({ regions, color: '#123456', lineWidth: 7, outlineWidth: 6 });
  const [eye, dot] = artwork.props.children.map((fragment) => fragment.props.children[1].props.children);
  assert.equal(eye[0].props.color, '#123456');
  assert.equal(eye[1].props.path, shine);
  assert.equal(eye[1].props.color, '#FFFFFF');
  assert.ok(!dot[1]);
});
