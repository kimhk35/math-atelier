// 탐구실험실 전체 순회: 두 실험실 100주제를 차례로 열어 오류·빈 화면·그리는 시간을 기록한다.
// 사용: node scripts/inquiry-sweep.mjs [오프라인폴더]
//   오프라인폴더를 주면 그 안의 html(file://)도 열어 본다(실험실 주제 몇 개 + 자료실).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawn} from 'node:child_process';
import {pathToFileURL} from 'node:url';

const offline = process.argv[2];
const root = path.resolve('public');
const types = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp'};
const server = http.createServer((req, res) => {
  let f = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!f.startsWith(root)) { res.writeHead(403).end(); return; }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!fs.existsSync(f)) { res.writeHead(404).end('nf'); return; }
  res.writeHead(200, {'Content-Type': types[path.extname(f)] || 'application/octet-stream'});
  fs.createReadStream(f).pipe(res);
});
await new Promise(r => server.listen(18431, '127.0.0.1', r));
const base = 'http://127.0.0.1:18431';

const EDGE = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'inq-sweep-'));
const port = 9300 + Math.floor(Math.random() * 500);
const edge = spawn(EDGE, ['--headless=new', '--no-sandbox', '--no-first-run', '--allow-file-access-from-files', '--remote-debugging-port=' + port, '--user-data-dir=' + prof, 'about:blank'], {stdio: 'ignore'});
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
const evalJS = async expr => (await cdp('Runtime.evaluate', {expression: expr, returnByValue: true, awaitPromise: true})).result?.result?.value;
await cdp('Runtime.enable'); await cdp('Page.enable'); await cdp('Log.enable');
await cdp('Emulation.setDeviceMetricsOverride', {width: 1280, height: 900, deviceScaleFactor: 1, mobile: false});
const errorsNow = () => events.filter(e => e.method === 'Runtime.exceptionThrown' || (e.method === 'Runtime.consoleAPICalled' && e.params.type === 'error') || (e.method === 'Log.entryAdded' && e.params.entry.level === 'error'))
  .map(e => e.params.exceptionDetails?.exception?.description || e.params.exceptionDetails?.text || e.params.entry?.text || JSON.stringify(e.params.args?.map(a => a.value))).map(s => String(s).split('\n')[0]);
const waitFor = async (expr, ms = 8000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await evalJS(expr)) return Date.now() - t0; await new Promise(r => setTimeout(r, 40)); } return -1; };

const problems = [], times = [];
// 실험실: 목록 화면에서 주제 id를 읽고 해시로 하나씩 연다(같은 페이지 안에서 옮겨 다님 = 실제 사용과 같음).
for (const room of ['conjecture-lab', 'paradox-lab']) {
  events.length = 0;
  await cdp('Page.navigate', {url: base + '/' + room + '/'});
  await waitFor("document.querySelectorAll('.cat-card').length >= 50");
  const ids = await evalJS("[...document.querySelectorAll('a.cat-card')].map(a => a.getAttribute('href').slice(1))");
  if (ids.length !== 50) problems.push(room + ': 열리는 주제 ' + ids.length + '개');
  for (const id of ids) {
    events.length = 0;
    const t0 = Date.now();
    await evalJS("location.hash = '" + id + "'");
    // 그림·결과가 채워질 때까지(.display 안에 글자나 그림이 생김)
    const ok = await waitFor("(() => { const d = document.querySelector('.display'); return d && document.querySelector('#question').textContent && (d.querySelector('svg,canvas,table,.metric,output,figure') || d.textContent.trim().length > 20); })()");
    await new Promise(r => setTimeout(r, 120));
    const ms = Date.now() - t0;
    const errs = errorsNow();
    const nan = await evalJS("/NaN|undefined|Infinity(?!\\s*[가-힣])/.test(document.querySelector('.display')?.innerText || '')");
    times.push([room + '#' + id, ms]);
    if (ok < 0) problems.push(room + '#' + id + ': 화면이 채워지지 않음');
    if (errs.length) problems.push(room + '#' + id + ': 오류 ' + errs.join(' / ').slice(0, 200));
    if (nan) problems.push(room + '#' + id + ': 화면에 NaN/undefined 글자');
  }
}
// 자료실
events.length = 0;
let t0 = Date.now();
await cdp('Page.navigate', {url: base + '/inquiry-materials/'});
const matOk = await waitFor("document.querySelectorAll('.mat .student').length === 100");
times.push(['inquiry-materials', Date.now() - t0]);
if (matOk < 0) problems.push('자료실: 활동지 100개가 안 보임');
if (errorsNow().length) problems.push('자료실 오류: ' + errorsNow().join(' / ').slice(0, 200));

// 오프라인 작업본(file://)
if (offline) {
  for (const [file, ready] of [['index.html', "document.querySelectorAll('.room-card').length === 3"], ['conjecture-lab.html#collatz', "document.querySelector('.display svg')"], ['paradox-lab.html#monty', "document.querySelector('.display button')"], ['paradox-lab.html#sorites', "document.querySelector('.display svg')"], ['materials.html#koch', "document.querySelectorAll('.mat .student').length === 100"]]) {
    events.length = 0; t0 = Date.now();
    const [f, hash] = file.split('#');
    await cdp('Page.navigate', {url: pathToFileURL(path.join(offline, f)).href + (hash ? '#' + hash : '')});
    const ok = await waitFor(ready, 15000);
    times.push(['오프라인 ' + file, Date.now() - t0]);
    if (ok < 0) problems.push('오프라인 ' + file + ': 화면이 채워지지 않음');
    if (errorsNow().length) problems.push('오프라인 ' + file + ' 오류: ' + errorsNow().join(' / ').slice(0, 200));
  }
  // 오프라인 실험 화면의 학습자료 링크가 materials.html을 가리키는지
  await cdp('Page.navigate', {url: pathToFileURL(path.join(offline, 'conjecture-lab.html')).href + '#goldbach'});
  await waitFor("document.querySelector('.mat-link')", 15000);
  const link = await evalJS("document.querySelector('.mat-link')?.getAttribute('href')");
  if (link !== 'materials.html#goldbach') problems.push('오프라인 학습자료 링크가 ' + link);
}

ws.close(); server.close();
await new Promise(r => { const k = spawn('taskkill', ['/PID', String(edge.pid), '/T', '/F'], {stdio: 'ignore'}); k.on('exit', r); k.on('error', r); });
const sorted = [...times].sort((a, b) => b[1] - a[1]);
const lab = times.filter(([n]) => n.includes('-lab#')).map(([, t]) => t).sort((a, b) => a - b);
console.log('실험실 주제 ' + lab.length + '개 · 그리는 시간 가운데값 ' + lab[Math.floor(lab.length / 2)] + 'ms · 가장 느린 5개: ' + sorted.slice(0, 5).map(([n, t]) => n + ' ' + t + 'ms').join(', '));
for (const [n, t] of times.filter(([n]) => !n.includes('-lab#'))) console.log('  ' + n + ': ' + t + 'ms');
console.log(problems.length ? '문제 ' + problems.length + '개\n  ' + problems.join('\n  ') : '모두 정상');
process.exit(problems.length ? 1 : 0);
