// 탐구실험실 화면 점검: public/을 로컬 서버로 띄우고 Edge(헤드리스)로 주소마다 열어
// 콘솔 오류·예외를 모으고 화면을 찍는다.
// 사용: node scripts/inquiry-check.mjs <출력폴더> <주소1> [주소2 ...]
//   주소 앞에 "375:" 를 붙이면 폭 375, "dark:" 를 붙이면 어두운 화면. 예: 375:dark:/conjecture-lab/#collatz
//   "run:" 다음에 JS를 주면 열고 나서 그 코드를 실행한다(예: 버튼 누르기). 형식: 주소|run:코드
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawn} from 'node:child_process';

const [outDir, ...targets] = process.argv.slice(2);
const root = path.resolve('public');
const types = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json'};
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let f = path.join(root, p);
  if (!f.startsWith(root)) { res.writeHead(403).end(); return; }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  else if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html';
  if (!fs.existsSync(f)) { res.writeHead(404).end('nf'); return; }
  res.writeHead(200, {'Content-Type': types[path.extname(f)] || 'application/octet-stream'});
  fs.createReadStream(f).pipe(res);
});
await new Promise(r => server.listen(18431, '127.0.0.1', r));

const EDGE = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'inq-edge-'));
const port = 9300 + Math.floor(Math.random() * 500);
const edge = spawn(EDGE, ['--headless=new', '--no-sandbox', '--disable-features=NetworkServiceSandbox', '--no-first-run', '--remote-debugging-port=' + port, '--user-data-dir=' + prof, 'about:blank'], {stdio: 'ignore'});
let wsUrl;
for (let i = 0; i < 60 && !wsUrl; i++) {
  await new Promise(r => setTimeout(r, 250));
  try { const list = await (await fetch('http://127.0.0.1:' + port + '/json')).json(); wsUrl = list.find(x => x.type === 'page')?.webSocketDebuggerUrl; } catch {}
}
const ws = new WebSocket(wsUrl);
await new Promise(r => ws.onopen = r);
let seq = 0; const waits = new Map(); const events = [];
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && waits.has(d.id)) { waits.get(d.id)(d); waits.delete(d.id); } else events.push(d); };
const cdp = (method, params = {}) => new Promise(r => { const id = ++seq; waits.set(id, r); ws.send(JSON.stringify({id, method, params})); });
await cdp('Runtime.enable'); await cdp('Page.enable'); await cdp('Log.enable');
fs.mkdirSync(outDir, {recursive: true});
let bad = 0;
for (const raw of targets) {
  let [spec, run] = raw.split('|run:');
  let width = 1280, dark = false, pdf = false; // "pdf:" = 화면 대신 A4 PDF로 저장(인쇄 모양 점검)
  while (/^(375|dark|pdf):/.test(spec)) { if (spec.startsWith('375:')) width = 375; else if (spec.startsWith('pdf:')) pdf = true; else dark = true; spec = spec.replace(/^(375|dark|pdf):/, ''); }
  await cdp('Emulation.setDeviceMetricsOverride', {width, height: 900, deviceScaleFactor: 1, mobile: width < 500});
  events.length = 0;
  await cdp('Page.navigate', {url: 'http://127.0.0.1:18431' + spec});
  await new Promise(r => setTimeout(r, 900));
  await cdp('Runtime.evaluate', {expression: "localStorage.setItem('atelier-theme','" + (dark ? 'dark' : 'light') + "');document.documentElement.dataset.theme='" + (dark ? 'dark' : 'light') + "'"});
  if (run) { await cdp('Runtime.evaluate', {expression: run, awaitPromise: true}); await new Promise(r => setTimeout(r, 700)); }
  const errs = events.filter(e => e.method === 'Runtime.exceptionThrown' || (e.method === 'Runtime.consoleAPICalled' && e.params.type === 'error') || (e.method === 'Log.entryAdded' && e.params.entry.level === 'error'))
    .map(e => e.params.exceptionDetails?.exception?.description || e.params.exceptionDetails?.text || e.params.entry?.text || JSON.stringify(e.params.args?.map(a => a.value)));
  const h = (await cdp('Runtime.evaluate', {expression: 'document.documentElement.scrollHeight', returnByValue: true})).result.result.value;
  const overflow = (await cdp('Runtime.evaluate', {expression: 'document.documentElement.scrollWidth>innerWidth+1', returnByValue: true})).result.result.value;
  await cdp('Emulation.setDeviceMetricsOverride', {width, height: Math.min(h, 6000), deviceScaleFactor: 1, mobile: width < 500});
  const shot = pdf ? await cdp('Page.printToPDF', {preferCSSPageSize: true, printBackground: true}) : await cdp('Page.captureScreenshot', {format: 'png'});
  const name = raw.replace(/\|run:.*/, '-run').replace(/[^a-z0-9가-힣-]+/gi, '_').replace(/^_|_$/g, '') + (pdf ? '.pdf' : '.png');
  fs.writeFileSync(path.join(outDir, name), Buffer.from(shot.result.data, 'base64'));
  if (errs.length || overflow) bad++;
  console.log((errs.length || overflow ? '✖ ' : '✔ ') + raw.slice(0, 80) + (overflow ? '  [가로 넘침]' : '') + (errs.length ? '  오류: ' + errs.join(' / ').slice(0, 300) : '') + '  → ' + name);
}
ws.close(); server.close();
await new Promise(r => { const k = spawn('taskkill', ['/PID', String(edge.pid), '/T', '/F'], {stdio: 'ignore'}); k.on('exit', r); k.on('error', r); });
console.log(bad ? '문제 ' + bad + '개' : '모두 정상');
process.exit(bad ? 1 : 0);
