// Nach npm run build: HTML-Datei ohne Webserver oder externe Anfragen.
import { readFile, writeFile } from 'node:fs/promises';

const html = await readFile('dist/index.html', 'utf8');
const script = /<script type="module"[^>]+src="\.\/(assets\/[^"]+\.js)"><\/script>/;
const [, asset] = html.match(script);
const image = await readFile('dist/kabelitz.png', 'base64');
const bundle = await readFile('dist/' + asset, 'utf8');
if (!bundle.includes('kabelitz.png')) throw new Error('Titelbild fehlt');
const code = bundle.replace('kabelitz.png', 'data:image/png;base64,' + image).replaceAll(/<\/script/gi, '<\\/script');
await writeFile('dist/Netzblick.html', html.replace(script, () => '<script type="module">' + code + '</script>'));
