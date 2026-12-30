import assert from 'node:assert/strict';
import path from 'node:path';
import { isBuiltin } from 'node:module';
import ts from 'typescript';

const root = process.cwd();
const slash = value => value.replace(/\\/g, '/');
const relative = file => slash(path.relative(root, file));
const configPath = ts.findConfigFile(root, ts.sys.fileExists, 'tsconfig.json');
if (!configPath) throw new Error('Missing tsconfig.json');
const config = ts.readConfigFile(configPath, ts.sys.readFile);
if (config.error)
  throw new Error(
    ts.flattenDiagnosticMessageText(config.error.messageText, '\n'),
  );
const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, root);
if (parsed.errors.length) {
  throw new Error(
    ts.formatDiagnosticsWithColorAndContext(parsed.errors, {
      getCurrentDirectory: () => root,
      getCanonicalFileName: file => file,
      getNewLine: () => '\n',
    }),
  );
}

// Explicitly review additions to this list when extracting pure helpers.
const pure = new Set([
  'src/recipes/domain.ts',
  'src/recipes/form.ts',
  'src/recipes/safeNumber.ts',
  'src/recipes/notebook.ts',
  'src/gallery/domain.ts',
  'src/compare/domain.ts',
]);
const platforms = {
  generic: [''],
  android: ['.android', '.native', ''],
  ios: ['.ios', '.native', ''],
  native: ['.native', ''],
};
const unplatformed = file =>
  file.replace(/\.(android|ios|native)(?=\.[^./]+$)/, '');
const forbidden = file =>
  /(^|\/)(mock|mocks|spike|spikes|__mocks__|__tests__)(\/|$)|\.(test|spec|mock|spike)\.[^/]+$/i.test(
    file,
  );
const isInside = file =>
  !file.startsWith('../') && file !== '..' && !path.isAbsolute(file);

function inspect(roots, pureFiles, host, base = root, suffixes = ['']) {
  const rel = file => slash(path.relative(base, file));
  const errors = new Set();
  const seen = new Set();
  function visit(file, chain, requirePure) {
    const name = rel(file);
    const route = [...chain, name];
    const fail = reason =>
      errors.add(
        `${reason} [suffixes: ${
          suffixes.join(', ') || 'generic'
        }]\n  ${route.join(' -> ')}`,
      );
    if (forbidden(name))
      return fail('Production imports a fixture or experiment');
    if (requirePure && !pureFiles.has(unplatformed(name)))
      return fail('Pure module imports outside the pure boundary');
    const key = `${requirePure}:${name}`;
    if (seen.has(key)) return;
    seen.add(key);
    if (name.endsWith('.json')) return;
    const source = host.readFile(file);
    if (source === undefined) return fail('Cannot read module');
    const ast = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
    function checkLoading(node) {
      if (
        ts.isCallExpression(node) &&
        (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
          (ts.isIdentifier(node.expression) &&
            node.expression.text === 'require')) &&
        (node.arguments.length !== 1 ||
          !ts.isStringLiteralLike(node.arguments[0]))
      ) {
        fail('Nonliteral module loading cannot be checked');
      }
      ts.forEachChild(node, checkLoading);
    }
    checkLoading(ast);
    const imports = ts.preProcessFile(source, true, true);
    if (
      imports.referencedFiles.length ||
      imports.typeReferenceDirectives.length
    ) {
      fail('Triple-slash file or type references are outside the import graph');
    }
    for (const { fileName: spec } of imports.importedFiles) {
      if (!spec.startsWith('.') && forbidden(slash(spec))) {
        fail(`Production imports a fixture or experiment: ${spec}`);
        continue;
      }
      const resolved = ts.resolveModuleName(
        spec,
        file,
        { ...parsed.options, moduleSuffixes: suffixes },
        host,
      ).resolvedModule;
      if (!resolved) {
        if (requirePure || !isBuiltin(spec))
          fail(`Unresolved or forbidden import ${spec}`);
        continue;
      }
      const target = path.resolve(resolved.resolvedFileName);
      const targetName = rel(target);
      const external =
        resolved.isExternalLibraryImport ||
        targetName.split('/').includes('node_modules');
      if (external) {
        if (requirePure)
          fail(`Pure module imports external dependency ${spec}`);
        continue;
      }
      if (!isInside(targetName)) {
        fail(`Import escapes repository: ${spec}`);
        continue;
      }
      visit(target, route, requirePure);
    }
  }
  for (const [file, requirePure] of roots) visit(file, [], requirePure);
  return [...errors];
}

// In-memory fixtures exercise resolution and diagnostics without writing files.
function selfTest() {
  const base = path.resolve(root, '.architecture-fixture');
  const files = new Map();
  const add = (name, body) => files.set(slash(path.resolve(base, name)), body);
  const host = {
    fileExists: file => files.has(slash(path.resolve(file))),
    readFile: file => files.get(slash(path.resolve(file))),
    directoryExists: dir =>
      [...files.keys()].some(file =>
        file.startsWith(slash(path.resolve(dir)) + '/'),
      ),
    getCurrentDirectory: () => base,
    realpath: file => file,
  };
  const run = (entry, strict = false, suffixes = ['']) =>
    inspect(
      [[path.resolve(base, entry), strict]],
      new Set(['domain.ts', 'helper.ts']),
      host,
      base,
      suffixes,
    ).join('\n');
  add('entry.ts', "export * from './helper';");
  add('helper.ts', "export * from './domain';");
  add('domain.ts', "export type { Item } from './helper';");
  assert.equal(run('entry.ts'), '');
  assert.equal(run('domain.ts', true), '');
  add('helper.ts', "export * from './mock/data';");
  add('mock/data.ts', 'export const data = 1;');
  assert.match(run('entry.ts'), /entry\.ts -> helper\.ts -> mock\/data\.ts/);
  add('helper.ts', "export type { View } from './View';");
  add('View.tsx', 'export type View = string;');
  assert.match(run('domain.ts', true), /domain\.ts -> helper\.ts -> View\.tsx/);
  add('helper.ts', "import type { X } from 'react-native';");
  assert.match(run('domain.ts', true), /react-native/);
  add('helper.ts', 'const x = require(name);');
  assert.match(run('entry.ts'), /Nonliteral module loading/);
  add('helper.ts', "import './missing';");
  assert.match(run('entry.ts'), /Unresolved or forbidden import .\/missing/);
  add('helper.ts', 'export const value = 1;');
  for (const platform of ['android', 'ios', 'native']) {
    add(
      `helper.${platform}.ts`,
      "import { NativeModules } from 'react-native';",
    );
    assert.equal(run('domain.ts', true), '');
    assert.match(
      run('domain.ts', true, platforms[platform]),
      new RegExp(`domain\\.ts -> helper\\.${platform}\\.ts`),
    );
    files.delete(slash(path.resolve(base, `helper.${platform}.ts`)));
  }
}

selfTest();
const sourceFiles = ts.sys.readDirectory(
  path.join(root, 'src'),
  ['.ts', '.tsx', '.js', '.jsx'],
  ['**/node_modules/**', '**/__tests__/**', '**/*.test.*', '**/*.spec.*'],
);
const roots = [
  ...['index.js', 'App.tsx'].map(file => [path.resolve(root, file), false]),
  ...sourceFiles.map(file => [file, false]),
  ...[...pure].map(file => [path.resolve(root, file), true]),
  ...sourceFiles
    .filter(file => pure.has(unplatformed(relative(file))))
    .map(file => [file, true]),
];
const errors = Object.values(platforms).flatMap(suffixes =>
  inspect(roots, pure, ts.sys, root, suffixes),
);
if (errors.length) {
  console.error(errors.join('\n\n'));
  process.exitCode = 1;
} else {
  console.log(
    `Architecture OK: ${sourceFiles.length} source files, ${pure.size} pure modules, negative fixtures`,
  );
}
