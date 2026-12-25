# TED-Insight · 全站 TED 精读、认知架构与趋势洞察

线上地址：https://callmind.yunti.uno/TED-Insight/

这是 TED Insight 的 **GitHub Pages 静态浏览版**：首页、发现（7772 场搜索/分类/主题/合集）、趋势洞察、详情页（视频播放、中英双语字幕、核心观点、认知架构、思维链路、演讲模型、深度分析、关联推荐）全部纯静态运行。

## 数据接入（静态 JSON）

- 全站演讲数据位于 [`data/`](data/README.md)，入口清单：[`data/manifest.json`](data/manifest.json)
- 单场数据：`data/talks/{id}.json`（精简字段 + 逐句中英字幕 + 预计算 `insight` 本地认知解析）
- 索引：`data/index.json`；目录：`data/catalog/catalog.json`；首页：`data/site/home.json`；趋势：`data/site/trends.json`
- 视频不落库：HLS / YouTube 在线播放；封面引用 TED CDN（`data/catalog/_thumbs.json`）

### 选择 JSON 而不是 XML / API 的原因

| 方案 | 结论 | 说明 |
|---|---|---|
| **静态 JSON（采用）** | ✅ 最适合 GitHub Pages | 浏览器原生 `fetch`、CDN 可缓存、按需单场约 10–40KB、无需服务器 |
| XML | ❌ | 体积更大、解析慢、无原生数组/数字类型 |
| API | ❌（当前） | Pages 无服务端；需要额外服务器/数据库/运维，只读内容没必要 |

如需账号登录、AI 深度解析、AI 演讲稿、AI 趋势研判、在线生成字幕：请在本地完整服务（`python3 -m pipeline.cli serve`）使用；本静态版对相关入口提供了清晰提示。

## 本地预览

```bash
python3 -m http.server 8899
# 打开 http://127.0.0.1:8899/TED-Insight/
```

## 数据统计

- 演讲 7772 场 · 有字幕并含中文 6707 场 · 句数 608,161
- 主题 387 · 主分类 20 · 封面 7772
- HLS 7399 · YouTube 373
