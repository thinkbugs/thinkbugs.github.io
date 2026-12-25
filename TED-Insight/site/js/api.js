import { aiSettings, state } from './store.js';

/* 后端可用性：本地 Python 服务支持 /api/*；GitHub Pages 静态版无后端 → 自动降级 */
let backendOn = null;

export function backendAvailable() {
  return backendOn === true;
}

export async function detectBackend() {
  if (window.__TED_STATIC__ === true) {
    backendOn = false;
    return false;
  }
  try {
    const r = await fetch('api/health', { cache: 'no-store' });
    const d = await r.json();
    backendOn = !!(r.ok && d && d.ok);
  } catch {
    backendOn = false;
  }
  return backendOn;
}

function scaleThumb(url, w, h) {
  let out = url.replace(/([?&]w=)\d+/, `$1${w}`);
  out = out.replace(/([?&]h=)\d+/, `$1${h}`);
  out = out.replace(/c=\d+%2C\d+/, `c=${w}%2C${h}`);
  out = out.replace(/c=\d+,\d+/, `c=${w},${h}`);
  return out;
}

/** 封面地址：优先使用静态缓存的 TED CDN 图（本地/静态站通用）；缺失时回退本地 API */
export function thumbUrl(slug, w = 0, h = 0) {
  const rec = (state.thumbs || {})[slug];
  const base = (rec && (rec.thumb || rec.url)) || '';
  if (base) {
    if (!w) return base;
    return scaleThumb(base, Math.round(w), Math.round(h || w * 9 / 16));
  }
  const s = encodeURIComponent(slug || '');
  if (!w) return `api/thumb/${s}`;
  return `api/thumb/${s}?w=${Math.round(w)}&h=${Math.round(h || w * 9 / 16)}`;
}

async function getJSON(url) {
  const r = await fetch(url, { cache: 'no-cache' });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || `HTTP ${r.status}`);
  return data;
}

async function postJSON(url, body) {
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body || {}),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || `HTTP ${r.status}`);
  return data;
}

function requireBackend() {
  if (!backendAvailable()) {
    throw new Error('STATIC_MODE');
  }
}

export async function fetchTalkJson(id) {
  const r = await fetch(`data/talks/${encodeURIComponent(id)}.json`, { cache: 'no-cache' });
  if (!r.ok) throw new Error(`talk ${id} HTTP ${r.status}`);
  return r.json();
}

export async function fetchInsight(id) {
  // 静态版：本地解析结果内嵌在 data/talks/{id}.json 的 insight 字段中
  if (!backendAvailable()) return null;
  const data = await getJSON(`api/insight/${encodeURIComponent(id)}`);
  return data.insight;
}

export async function generateInsight(id, force = true) {
  requireBackend();
  return postJSON(`api/insight/${encodeURIComponent(id)}`, { settings: aiSettings(), force });
}

export async function generateSpeech(payload) {
  requireBackend();
  return postJSON('api/speech', { ...payload, settings: aiSettings() });
}

export async function testAI(settings) {
  requireBackend();
  return postJSON('api/ai/test', { settings: settings || aiSettings() });
}

export async function fetchTrendsAI(force = false) {
  requireBackend();
  return postJSON('api/trends/ai', { settings: aiSettings(), force });
}

export async function lookupWord(word) {
  const r = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
  if (!r.ok) throw new Error(String(r.status));
  const data = await r.json();
  return (data || []).slice(0, 2).map((e) => {
    const ph = e.phonetic || (e.phonetics || []).map((p) => p.text).find(Boolean) || '';
    const defs = (e.meanings || []).slice(0, 3).map((m) =>
      `· [${m.partOfSpeech}] ${(m.definitions || [])[0]?.definition || ''}`).join('\n');
    return `${e.word || word} ${ph}\n${defs}`;
  }).join('\n\n');
}
