'use strict';

importScripts('vendor/pyodide.js', 'vendor/pyodide.asm.js');

const root = new URL('./', self.location);
const asset = path => new URL(path, root).href;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

let ready;
let queue = Promise.resolve();

async function init() {
  const runtime = await loadPyodide({indexURL: asset('vendor/')});
  await runtime.loadPackage(['sqlite3', 'lxml', 'hashlib', 'tzdata']);
  const archive = await fetch(asset('workbench-runtime.zip?v=c4c2aa1203d8041d'));
  if (!archive.ok) throw new Error('无法加载演示程序');
  runtime.unpackArchive(await archive.arrayBuffer(), 'zip', {extractDir: '/workbench'});
  const state = '/demo-state-' + encodeURIComponent(root.pathname);
  runtime.FS.mkdir(state);
  runtime.FS.mount(runtime.FS.filesystems.IDBFS, {}, state);
  runtime.globals.set('demo_state_path', state);
  await sync(runtime, true);
  runtime.runPython(
    "import sys\nsys.path.insert(0, '/workbench')\nfrom browser_runtime import dispatch, initialize\ninitialize(demo_state_path)"
  );
  await sync(runtime);
  return runtime;
}

function sync(runtime, read = false) {
  return new Promise((resolve, reject) => {
    runtime.FS.syncfs(read, error => error ? reject(error) : resolve());
  });
}

async function handle(request, path) {
  const runtime = await (ready ??= init().catch(error => { ready = null; throw error; }));
  const method = request.method;
  const raw = method === 'POST' ? new Uint8Array(await request.arrayBuffer()) : new Uint8Array();
  const dispatch = runtime.globals.get('dispatch');
  let result;
  try {
    result = JSON.parse(dispatch(method, path, raw));
  } finally {
    dispatch.destroy();
  }
  if (method === 'POST') await sync(runtime);
  const [status, headers, encoded] = result;
  if (method === 'POST' && status === 200 &&
      ['/api/post-meetings/update','/api/post-document/upload','/api/archived-issue/update'].includes(path.split('?')[0])) {
    for (const tab of await self.clients.matchAll({type:'window'})) tab.postMessage({type:'meeting-document-saved'});
  }
  return new Response(Uint8Array.from(atob(encoded), char => char.charCodeAt(0)), {status, headers});
}

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (!url.href.startsWith(root.href)) return;
  const path = '/' + url.pathname.slice(root.pathname.length);
  if (!path.startsWith('/api/')) return;
  const job = queue.then(() => handle(event.request, path + url.search));
  queue = job.catch(() => {});
  event.respondWith(job.catch(error => {
    console.error(error);
    return new Response(JSON.stringify({error:'演示程序载入失败，请刷新网页后重试。'}),
      {status:503, headers:{'Content-Type':'application/json; charset=utf-8'}});
  }));
});
