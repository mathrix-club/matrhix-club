// Site checks: node scripts/check.mjs (run by .github/workflows/check.yml). Node only, no packages.
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { execFileSync } from 'node:child_process';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const fail = []; const check = (ok, msg) => { if (!ok) fail.push(msg); };

// 1. every local src/href in the pages exists, every loaded script parses, and the ?v= numbers match
const pages = ['index.html', '404.html', 'brand.html'].filter(f => fs.existsSync(path.join(root, f)));
const versions = new Set();
for (const page of pages) for (const [, attr, url] of read(page).matchAll(/\b(src|href)="([^"]+)"/g)) {
  if (/^(https?:|mailto:|tel:|#|data:|\/$)/.test(url)) continue;
  const [file, query = ''] = url.split('#')[0].split('?'); const v = query.match(/v=(\d+)/); if (v && page === 'index.html') versions.add(v[1]);
  check(fs.existsSync(path.join(root, file)), `${page}: ${attr}="${url}" does not exist`);
  if (attr === 'src' && file.endsWith('.js') && fs.existsSync(path.join(root, file))) {
    try { execFileSync(process.execPath, ['--check', path.join(root, file)], { stdio: 'pipe' }); } catch (e) { fail.push(`${file}: ${e.stderr}`); }
  }
}
try { execFileSync(process.execPath, ['--check', path.join(root, 'sw.js')], { stdio: 'pipe' }); } catch (e) { fail.push(`sw.js: ${e.stderr}`); }
check(versions.size === 1, `index.html: the ?v= numbers differ (${[...versions].join(', ')})`);

// 2. no emoji, no example.com, no API keys in any text file we ship or run
const skip = /^(\.git|\.claude|vendor|fonts|node_modules)(\/|$)/;
const walk = d => fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap(e => {
  const p = path.join(d, e.name); if (skip.test(p)) return []; return e.isDirectory() ? walk(p) : [p]; });
const self = path.join('scripts', 'check.mjs');
for (const f of walk('.').filter(f => /\.(html|css|js|mjs|json|ya?ml|md|svg|txt)$/.test(f) && f !== self)) {
  const s = read(f);
  check(!/[\u{1F000}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{FE0F}]/u.test(s), `${f}: contains an emoji`);
  // allowed: the "name@example.com" hint on the contact form, and placeholders marked // REPLACE in js/config.js
  const ex = s.split('\n').filter(l => /example\.(com|org)/i.test(l) && !/name@example\.com|\/\/ REPLACE/.test(l));
  check(!ex.length, `${f}: contains example.com: ${ex.join(' | ').trim().slice(0, 120)}`);
  check(!/(AIza[0-9A-Za-z_-]{35}|sk-[A-Za-z0-9]{20,}|gh[pousr]_[A-Za-z0-9]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY)/.test(s), `${f}: looks like it holds an API key or private key`);
}

// 3. size budgets
const kb = f => fs.statSync(path.join(root, f)).size / 1024;
check(kb('css/styles.css') < 80, `css/styles.css is ${kb('css/styles.css').toFixed(1)} KB (budget 80 KB)`);
check(kb('js/home.js') < 15, `js/home.js (hero) is ${kb('js/home.js').toFixed(1)} KB (budget 15 KB)`);
check(kb('css/home.css') < 6, `css/home.css is ${kb('css/home.css').toFixed(1)} KB (budget 6 KB)`);
check(kb('css/features.css') < 6, `css/features.css is ${kb('css/features.css').toFixed(1)} KB (budget 6 KB)`);
check(kb('js/features.js') < 8, `js/features.js is ${kb('js/features.js').toFixed(1)} KB (budget 8 KB)`);
check(kb('js/space.js') < 12, `js/space.js is ${kb('js/space.js').toFixed(1)} KB (budget 12 KB)`);

// 4. sandbox physics self-checks (the pure functions between the two markers in js/sandbox.js)
const src = read('js/sandbox.js'); const physics = src.slice(src.indexOf('/* ---------- physics'), src.indexOf('/* ---------- canvas helper'));
const S = vm.runInNewContext(src.match(/var G = [\d.]+;/)[0] + physics + ';({ planeState, v, acc, G })', { Math });
check(!S.planeState(20, 4, 0.5, 0.3).sliding && S.planeState(30, 4, 0.5, 0.3).sliding, 'sandbox: plane threshold (tan 20 < 0.5 holds, tan 30 > 0.5 slides)');
check(Math.abs(S.planeState(30, 2, 0.5, 0.3).a - S.G * (0.5 - 0.3 * Math.cos(Math.PI / 6))) < 1e-9, 'sandbox: plane acceleration');
check(S.v(1) === 0 && S.v(3) === 0 && S.acc(2) === 0, 'sandbox: calculus (v = 0 at t = 1 and 3, a = 0 at t = 2)');

if (fail.length) { console.error(fail.map(m => '  x ' + m).join('\n')); process.exit(1); }
console.log(`check.mjs: all checks passed (${pages.length} pages, ?v=${[...versions][0]})`);
