// Warns when the English "Seeing data" article has changed since it was translated.
//
// The Norwegian and Spanish versions are translations of a specific English text. This
// keeps a fingerprint (hash) of every English paragraph-level block and every figure
// title/caption/credit as they were when each translation was last brought up to date,
// in src/articles/seeing-data/i18n/source-hashes.json. A check lists every English
// block or caption whose text no longer matches, with its section and the start of the
// text, so you know what to re-translate.
//
//   node scripts/check-translations.mjs            report; never fails (runs before every build)
//   node scripts/check-translations.mjs --github   same, as GitHub Actions warnings + summary
//   node scripts/check-translations.mjs --strict   exit 1 if anything is out of date
//   node scripts/check-translations.mjs --accept no|es|all
//       after re-translating: record the current English as the translated source
//
// npm scripts: check-translations, accept-translations -- <lang>

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'src/articles/seeing-data');
const articleFile = path.join(dir, 'article.html');
const figuresDir = path.join(dir, 'figures');
const manifestFile = path.join(dir, 'i18n/source-hashes.json');
const LANGS = { no: 'Norwegian', es: 'Spanish' };
const repoRel = (p) => path.relative(path.join(root, '..'), p).split(path.sep).join('/');

const hash = (s) => crypto.createHash('sha256').update(s.replace(/\s+/g, ' ').trim()).digest('hex').slice(0, 16);
const plain = (html) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

/** Top-level blocks of the article (paragraphs, headings, lists, tables, figures...). */
function articleBlocks() {
	const src = fs.readFileSync(articleFile, 'utf8');
	const VOID = new Set(['br', 'img', 'hr', 'input', 'meta', 'link', 'source', 'wbr', 'col']);
	const blocks = [];
	let depth = 0;
	let start = -1;
	let section = '(top)';
	for (const m of src.matchAll(/<(\/?)([a-zA-Z][\w-]*)[^>]*?(\/?)>/g)) {
		const [tag, closing, name, selfClose] = m;
		const lower = name.toLowerCase();
		if (VOID.has(lower) || selfClose) {
			if (depth === 0) blocks.push({ text: tag, at: m.index, section });
			continue;
		}
		if (!closing) {
			if (depth === 0) start = m.index;
			depth++;
		} else {
			depth--;
			if (depth === 0 && start >= 0) {
				const html = src.slice(start, m.index + tag.length);
				const h2 = html.match(/^<h2 id="([^"]+)"/);
				if (h2) section = h2[1];
				blocks.push({ text: html, at: start, section });
				start = -1;
			}
		}
	}
	const lineOf = (i) => src.slice(0, i).split('\n').length;
	return blocks.map((b) => ({ hash: hash(b.text), section: b.section, line: lineOf(b.at), preview: plain(b.text).slice(0, 90) }));
}

/** Title, caption and credit of every figure module, as string literals in the source. */
function captions() {
	const BS = '\\\\';
	const str = `(?:'(?:${BS}.|[^'${BS}])*'|"(?:${BS}.|[^"${BS}])*"|\`(?:${BS}.|[^\`${BS}])*\`)`;
	const out = {};
	for (const f of fs.readdirSync(figuresDir).filter((n) => /^fig-\d+-\d+\.ts$/.test(n)).sort()) {
		const src = fs.readFileSync(path.join(figuresDir, f), 'utf8');
		const id = f.slice(4, -3).replace('-', '.');
		const parts = [];
		for (const key of ['title', 'caption', 'credit']) {
			const m = src.match(new RegExp(`^\\s*${key}\\s*:\\s*((?:${str}\\s*\\+?\\s*)+)`, 'm'));
			parts.push(m ? [...m[1].matchAll(new RegExp(str, 'g'))].map((x) => x[0].slice(1, -1)).join('') : '');
		}
		const line = src.slice(0, src.search(/^\s*title\s*:/m)).split('\n').length;
		out[id] = { hash: hash(parts.join('␞')), file: path.join(figuresDir, f), line, preview: parts[0] };
	}
	return out;
}

const args = process.argv.slice(2);
const blocks = articleBlocks();
const caps = captions();
let manifest = fs.existsSync(manifestFile) ? JSON.parse(fs.readFileSync(manifestFile, 'utf8')) : {};

if (args[0] === '--accept') {
	const which = args[1] === 'all' || !args[1] ? Object.keys(LANGS) : [args[1]];
	for (const lang of which) {
		if (!LANGS[lang]) throw new Error(`Unknown language ${lang}; use ${Object.keys(LANGS).join(', ')} or all`);
		manifest[lang] = {
			article: [...new Set(blocks.map((b) => b.hash))],
			captions: Object.fromEntries(Object.entries(caps).map(([id, c]) => [id, c.hash])),
			acceptedAt: new Date().toISOString().slice(0, 10),
		};
		console.log(`Recorded the current English as the source of the ${LANGS[lang]} translation.`);
	}
	fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, '\t') + '\n');
	process.exit(0);
}

const github = args.includes('--github');
const summary = [];
let stale = 0;
for (const [lang, name] of Object.entries(LANGS)) {
	const m = manifest[lang];
	if (!m) {
		console.log(`No translation record for ${name}; run --accept ${lang} once it is up to date.`);
		continue;
	}
	const known = new Set(m.article);
	const changed = blocks.filter((b) => !known.has(b.hash) && b.preview);
	const current = new Set(blocks.map((b) => b.hash));
	const removed = m.article.filter((h) => !current.has(h)).length - changed.length;
	const capChanged = Object.entries(caps).filter(([id, c]) => m.captions[id] !== c.hash);
	const capRemoved = Object.keys(m.captions).filter((id) => !caps[id]);
	const n = changed.length + capChanged.length + capRemoved.length + Math.max(0, removed);
	if (!n) {
		console.log(`${name}: up to date with the English (recorded ${m.acceptedAt}).`);
		continue;
	}
	stale += n;
	console.log(`\n${name} translation is behind the English (recorded ${m.acceptedAt}):`);
	summary.push(`### ${name}`, '');
	for (const b of changed) {
		const msg = `Changed or new since the ${name} translation, in section ${b.section}: “${b.preview}…”`;
		console.log(`  article.html:${b.line}  [${b.section}]  ${b.preview}`);
		summary.push(`- \`article.html:${b.line}\` (${b.section}): ${b.preview}…`);
		if (github) console.log(`::warning file=${repoRel(articleFile)},line=${b.line},title=${name} translation out of date::${msg}`);
	}
	if (removed > 0) {
		console.log(`  ${removed} English block(s) were removed; delete their translation too.`);
		summary.push(`- ${removed} English block(s) removed`);
	}
	for (const [id, c] of capChanged) {
		console.log(`  figure ${id}: title, caption or credit changed (${path.basename(c.file)})`);
		summary.push(`- Figure ${id}: caption changed (\`${path.basename(c.file)}\`)`);
		if (github) console.log(`::warning file=${repoRel(c.file)},line=${c.line},title=${name} caption out of date::Figure ${id}'s title, caption or credit changed since the ${name} translation (captions.${lang}.json).`);
	}
	for (const id of capRemoved) {
		console.log(`  figure ${id}: removed; delete it from captions.${lang}.json`);
		summary.push(`- Figure ${id}: removed`);
	}
	console.log(`  When re-translated: npm run accept-translations -- ${lang}`);
	summary.push('', `When re-translated: \`npm run accept-translations -- ${lang}\``, '');
}

if (github && process.env.GITHUB_STEP_SUMMARY && summary.length) {
	fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, ['## Seeing data: translations out of date', '', ...summary].join('\n') + '\n');
}
if (stale && args.includes('--strict')) process.exit(1);
