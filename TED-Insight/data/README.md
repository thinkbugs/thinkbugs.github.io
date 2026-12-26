# TED-Insight 数据集（静态 JSON）

版本 `2.1.0` · 生成时间 `2026-12-26 15:25:06` · 访问根地址：`https://callmind.yunti.uno/TED-Insight/`

> 接入方式结论：**静态 JSON + 按需单场文件** 是最适合 GitHub Pages 的方案。
> XML 冗余且解析慢；自建 API 需要服务器/运维且 Pages 不支持；静态 JSON 浏览器原生 `fetch` 即可、可被 CDN 缓存、可按需只加载打开的那一场。

## 数据规模

- 演讲：**7772** 场（全部内嵌 `insight` 本地认知解析）
- 有字幕并带中文：**6707** 场（占全部演讲 86.3%；有字幕场次中文覆盖 100.0%）
- 主题：387 个 · 主分类：20 个
- 封面：7772 场（远程 TED CDN，不占仓库）
- 视频：不落库，7399 场在线 HLS + 373 场 YouTube 外链

## 文件结构

```
data/
├── manifest.json              # 数据集清单、字段 schema、接入示例
├── index.json                 # 全站索引（7772 条，列表/搜索/统计用，约几 MB）
├── talks/{id}.json           # 单场完整数据（含逐句中英字幕 + insight），按需 fetch
├── catalog/
│   ├── catalog.json           # 全站目录（标题/讲者/时长/主题/简介/发布时间）
│   ├── category-tree.json     # 20 主分类 → 273 子主题
│   ├── topic-talks.json       # 主题 → talk slug 列表
│   ├── topics.json            # 387 个官方主题
│   ├── _i18n.json             # TED 官方中文标题/简介
│   ├── _title_mt.json         # 补充中文标题/简介（机翻+人工）
│   └── _thumbs.json           # slug → TED CDN 封面 URL
├── site/
│   ├── home.json              # 首页 Hero/合集/分类/升温主题
│   └── trends.json            # 趋势洞察数据
└── README.md
```

## 快速接入

### 1. 浏览器 / 你的前端

```js
// 相对当前站点路径，或使用绝对地址
const BASE = 'https://callmind.yunti.uno/TED-Insight/';

const index = await fetch(BASE + 'data/index.json').then(r => r.json());       // 全站索引
const catalog = await fetch(BASE + 'data/catalog/catalog.json').then(r => r.json());
const talk = await fetch(BASE + 'data/talks/194922.json').then(r => r.json()); // 单场（含字幕+解析）

// 播放视频：HLS 用 hls.js；YouTube 场次用 iframe
// talk.streamUrl → new Hls().loadSource(talk.streamUrl)
// talk.youtubeId → https://www.youtube.com/embed/{youtubeId}
```

### 2. curl / Python

```bash
curl -s https://callmind.yunti.uno/TED-Insight/data/manifest.json | python3 -m json.tool | head -40
curl -s https://callmind.yunti.uno/TED-Insight/data/talks/194922.json | python3 -m json.tool | head -60
```

```python
import urllib.request, json
base = "https://callmind.yunti.uno/TED-Insight/"
talk = json.load(urllib.request.urlopen(base + "data/talks/194922.json"))
print(talk["title"], len(talk["sentences"]), talk["insight"]["core"]["oneLiner"])
```

### 3. 单场 JSON 字段（节选）

```json
{
  "id": "194922",
  "slug": "vitalik_buterin_ethereum_s_cofounder_on_the_future_of_crypto_and_ai",
  "title": "Ethereum's cofounder on the future of crypto and AI",
  "titleZh": "以太坊的共同创办人谈 AI 的未来",
  "speaker": "Vitalik Buterin",
  "durationMs": 884000,
  "topics": ["technology", "ai", "…"],
  "streamUrl": "https://hls.ted.com/talks/194922.m3u8",
  "youtubeId": "",
  "sentences": [{"id": 0, "startMs": 364, "endMs": 4200, "en": "…", "zh": "…"}],
  "insight": {
    "engine": "local",
    "core": {"oneLiner": "…", "abstract": "…", "takeaways": ["…"]},
    "cognitive": {"layers": ["L1…L5"]},
    "valueModel": {"origin": {"coreValue": "…"}, "layers": ["自我 → 关系 → 生存 → 组织 → 社会 → 环境"], "links": ["…"], "tensions": ["…"]},
    "thoughtChain": ["…"],
    "speechModel": {"title": "…", "template": "…"},
    "deepAnalysis": {"strengths": ["…"], "counterarguments": ["…"]}
  }
}
```

## 为什么不上传原始 `raw/*.vtt` 与完整 `talks/*.json`

1. 原始 7772 场完整 JSON 约 1.0 GB + raw VTT 122 MB，逼近/超过 GitHub Pages 1 GB 限制；
2. 前端只需要 `id/startMs/endMs/en/zh` 与 `streamUrl/youtubeId`，`words/units/qa` 与 raw VTT 冗余；
3. 精简后单场约 10–40 KB（全站约 200 MB），且把本地规则解析 `insight` 一并内嵌，详情页一次请求即可展示；
4. 视频与封面仍走 TED 在线 CDN，零本地媒体文件。
