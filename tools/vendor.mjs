// node tools/vendor.mjs   Copies the AI companies' own libraries into site/vendor, each as one file, so that a key never passes through anybody else's code. Run it after changing their versions in package.json.
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
const need = createRequire(import.meta.url), { build } = need('esbuild'), at = (p) => new URL(`../${p}`, import.meta.url).pathname;
for (const [name, from] of [['anthropic', '@anthropic-ai/sdk'], ['openai', 'openai']]) {
  const dir = need.resolve(from).split(`${path.sep}${from}${path.sep}`)[0], { version, license } = JSON.parse(fs.readFileSync(`${dir}/${from}/package.json`, 'utf8'));
  await build({ stdin: { contents: `export { default } from '${from}';`, resolveDir: at('.') }, bundle: true, minify: true, format: 'esm', platform: 'browser', target: 'es2022', legalComments: 'none', banner: { js: `// ${from} ${version}, licence ${license}. Made by tools/vendor.mjs, not by hand.` }, outfile: at(`site/vendor/${name}.js`) });
  console.log(name, version, Math.round(fs.statSync(at(`site/vendor/${name}.js`)).size / 1024), 'KB');
}
