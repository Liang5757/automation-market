import { spawn } from 'node:child_process';
import { access, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const browserPath = await (async () => {
  for (const path of [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  ]) {
    try { await access(path); return path; } catch { /* try next browser */ }
  }
  throw Error('未找到 Chrome 或 Edge');
})();

const profile = await mkdtemp(join(tmpdir(), 'automation-market-browser-check-'));
const workspace = resolve(fileURLToPath(new URL('..', import.meta.url)));
const child = spawn(browserPath, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--remote-debugging-port=0',
  `--user-data-dir=${profile}`, 'http://127.0.0.1:4173/detail.html',
], { windowsHide: true, stdio: 'ignore' });

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
async function waitForPort() {
  for (let i = 0; i < 80; i++) {
    try { return (await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]; }
    catch { await sleep(100); }
  }
  throw Error('浏览器调试端口未启动');
}

let ws;
try {
  const port = await waitForPort();
  const targets = await fetch(`http://127.0.0.1:${port}/json/list`).then((r) => r.json());
  const target = targets.find((t) => t.type === 'page');
  if (!target) throw Error('未找到页面');
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((done, fail) => { ws.onopen = done; ws.onerror = fail; });
  let nextId = 0;
  const pending = new Map();
  ws.onmessage = ({ data }) => {
    const response = JSON.parse(data);
    if (!pending.has(response.id)) return;
    const { done, fail } = pending.get(response.id);
    pending.delete(response.id);
    response.error ? fail(Error(response.error.message)) : done(response.result);
  };
  const call = (method, params = {}) => new Promise((done, fail) => {
    const id = ++nextId;
    pending.set(id, { done, fail });
    ws.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async (expression) => {
    const result = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw Error(result.exceptionDetails.text);
    return result.result.value;
  };
  let detail;
  for (let i = 0; i < 40; i++) {
    detail = await evaluate(`(() => { const status = document.getElementById('install-status'); return status ? {status:status.textContent,href:document.getElementById('install-link').href,promptLength:document.getElementById('full-prompt').textContent.length} : {status:'loading',href:'',promptLength:0}; })()`);
    if (detail.status.includes('校验通过')) break;
    await sleep(100);
  }
  const link = new URL(detail.href);
  const request = link.searchParams.get('prompt') ?? '';
  if (link.protocol !== 'codex:' || link.host !== 'new' || resolve(link.searchParams.get('path') ?? '') !== workspace || !request.includes('PAUSED') || !request.includes('manifest.json') || detail.promptLength < 2000) throw Error('快捷安装入口不完整');
  await call('Emulation.setDeviceMetricsOverride', { width: 390, height: 900, deviceScaleFactor: 1, mobile: true });
  const mobile = await evaluate(`({viewport:innerWidth,content:document.documentElement.scrollWidth})`);
  if (mobile.content > mobile.viewport) throw Error('详情页窄屏横向溢出');
  await call('Page.navigate', { url: 'http://127.0.0.1:4173/' });
  let home;
  for (let i = 0; i < 40; i++) {
    home = await evaluate(`(() => { const input=document.getElementById('search'); if (!input) return null; input.value='无匹配项'; input.dispatchEvent(new Event('input',{bubbles:true})); return {cardLink:document.querySelector('.task-card').href,filtered:document.querySelector('.task-card').hidden,viewport:innerWidth,content:document.documentElement.scrollWidth}; })()`);
    if (home?.filtered) break;
    await sleep(100);
  }
  if (!home?.cardLink.endsWith('/detail.html') || !home.filtered || home.content > home.viewport) throw Error('主页导航、搜索或窄屏布局异常');
  console.log(JSON.stringify({ detailReady: true, promptLength: detail.promptLength, deepLinkProtocol: link.protocol, deepLinkPath: Boolean(link.searchParams.get('path')), mobile, home }, null, 2));
} finally {
  ws?.close();
  child.kill();
  if (resolve(profile).startsWith(resolve(tmpdir()) + '\\') && profile.includes('automation-market-browser-check-')) {
    await sleep(500);
    await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}
