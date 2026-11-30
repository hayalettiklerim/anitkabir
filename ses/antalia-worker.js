// Antalia-2 Mini (erkek sesi) — tarayıcıda çalışan Web Worker.
// Motor ve modeller: Antalia-2 Mini, PatientDesk AI, Apache-2.0 (ses/antalia/LICENSE, NOTICE).
// Worker yapısı İstima'dan (Ubeyd Gencer, Apache-2.0) uyarlanmıştır.
//   -> {type:'init'}                       <- {type:'progress', loaded, total} ... {type:'ready'}
//   -> {type:'synth', id, text, speed?}    <- {type:'audio', id, audio(Float32Array), sampleRate}
//   <- {type:'error', stage?, id?, message}
import { Engine, SAMPLE_RATE, speak } from './antalia/tts.js';
import { loadFrontend } from './antalia/frontend.js';

const ORT = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.30.0/dist/';
const ROOT = new URL('./antalia/', import.meta.url);
const FILES = { text: 'text.onnx', cond: 'cond.onnx', flow: 'flow.onnx', vocoder: 'vocoder.fp16.onnx' };
const CACHE = 'antalia-mini-v1';
let engine = null, frontend = null;

async function getBuffer(cache, url, size, onBytes) {
  if (cache) {
    try { const hit = await cache.match(url); if (hit) { const b = await hit.arrayBuffer(); onBytes(b.byteLength); return b; } } catch (e) { /* ağdan indir */ }
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  const parts = []; let n = 0;
  const reader = res.body.getReader();
  for (;;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); n += value.byteLength; onBytes(value.byteLength); }
  const out = new Uint8Array(n); let o = 0; for (const p of parts) { out.set(p, o); o += p.byteLength; }
  if (cache) { try { await cache.put(url, new Response(out, { headers: { 'content-type': 'application/octet-stream' } })); } catch (e) { /* kota */ } }
  return out.buffer;
}

async function init() {
  const manifest = await (await fetch(new URL('models/model-info.json', ROOT))).json();
  const ort = await import(`${ORT}ort.wasm.min.mjs`);
  ort.env.wasm.wasmPaths = ORT;
  const cores = self.crossOriginIsolated ? navigator.hardwareConcurrency || 1 : 1;
  ort.env.wasm.numThreads = Math.max(1, Math.min(4, Math.floor(cores / 2)));
  let cache = null; try { cache = await caches.open(CACHE); } catch (e) { cache = null; }
  const keys = Object.keys(FILES);
  const total = keys.reduce((a, k) => a + (manifest.files?.[FILES[k]]?.bytes || 0), 0);
  let loaded = 0;
  const report = (n) => { loaded += n; postMessage({ type: 'progress', loaded: Math.min(loaded, total), total }); };
  const [buffers, fe] = await Promise.all([
    Promise.all(keys.map((k) => getBuffer(cache, new URL(`models/${FILES[k]}`, ROOT).href, 0, report))),
    loadFrontend(new URL('frontend-data.json.gz', ROOT)),
  ]);
  frontend = fe;
  engine = await Engine.create(ort, Object.fromEntries(keys.map((k, i) => [k, buffers[i]])), manifest, ['wasm']);
  for await (const _ of speak(engine, frontend.modelText('Merhaba.'), { steps: 1 })) { /* ısınma */ }
  postMessage({ type: 'ready' });
}

async function synth({ id, text, speed }) {
  const parts = []; let n = 0;
  for await (const { audio } of speak(engine, frontend.modelText(text), { seed: 0, speed: speed ? speed * 0.95 : undefined })) { parts.push(audio); n += audio.length; }
  const out = new Float32Array(n); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; }
  postMessage({ type: 'audio', id, audio: out, sampleRate: SAMPLE_RATE }, [out.buffer]);
}

let queue = Promise.resolve();
onmessage = (ev) => {
  const msg = ev.data || {};
  queue = queue.then(async () => {
    try {
      if (msg.type === 'init') await init();
      else if (msg.type === 'synth') await synth(msg);
    } catch (err) {
      postMessage({ type: 'error', stage: msg.type === 'init' ? 'init' : undefined, id: msg.id, message: String(err?.message || err) });
    }
  });
};
