# quant-content

悟空量化公开研究档案与资料库。**一个内容源，多个前端消费；先讲为什么，再讲做了什么、怎么做。**

这个仓库只放**已发布**的公开文章。私有草稿、证据、Why 决策记录仍然留在 `llm-wiki`；这里放的是蒸馏后的公开版本。

## 原则

1. **Why 是必填字段。** 每篇文章的 frontmatter 必须有 `question`、`thesis`、`why`。写不出这三行，说明还没想清楚，不应该发布。
2. **内容集中，模块分散。** 文章不拆到 12 个代码 repo；模块只是 frontmatter 里的一个 key，通过 `modules/<key>.yaml` 关联。
3. **源文件进 Git，生成物不进 Git。** `articles/`、`modules/`、`assets/`、`theme/` 是源；`dist/` 是构建产物，已 gitignore。
4. **一个内容源，多端消费。** `dist/site` 给网站（SEO/分享），`dist/content.json` 给小程序/App/公众号，`dist/articles/<slug>.json` 给单篇消费。
5. **公开与私有分层。** `llm-wiki` 写真相和证据，`quant-content` 写公开版；不要把原始研究笔记直接发布。

## 目录

```
quant-content/
├── articles/<module>/<kind>.md   # 文章源文件（Markdown + frontmatter）
├── library/buffett/{en,zh}/       # 巴菲特致股东信源文件（双语）
├── modules/<module>.yaml          # 模块元数据：title / why / series / CTA
├── assets/                        # 封面、配图、二维码
├── schemas/article.schema.json    # frontmatter 契约
├── theme/                         # 统一文章设计（layout / CSS / JS / hero art）
├── scripts/
│   ├── lib.mjs                    # 读取、校验、SEO、卡片渲染
│   ├── validate.mjs               # 只校验，不写文件
│   └── build.mjs                  # 生成 dist/
└── dist/                          # 构建产物，gitignored
    ├── site/                      # 规范 HTML 站，挂到站点 /articles/（含 /buffett/ 书信库）
    ├── content.json               # 多前端清单
    └── articles/<slug>.json/.md   # 单篇结构化内容
```

## Frontmatter

必填字段：

| 字段 | 说明 |
|---|---|
| `title` | 标题 |
| `slug` | URL 稳定标识；发布后不要改（`national-team` 保留原线上 URL） |
| `kind` | `why` / `research` / `design` / `release` / `guide` |
| `module` | 模块 key，对应 `modules/<key>.yaml` |
| `series` | 系列 key，通常等于 module |
| `summary` | 卡片和 hero 的摘要 |
| `question` | 读者脑子里的问题 |
| `thesis` | 一句话结论 |
| `why` | 为什么做这个功能/这篇研究 |
| `published_at` / `updated_at` | `YYYY-MM-DD` |
| `boundary` | 本文不主张什么、反例、边界 |
| `cover` | 封面路径，例如 `/articles/assets/foo.png` |
| `status` | `active` / `superseded` / `archived` |

按类型额外要求：

- `why` 和 `research` 必须有 `data_as_of`。
- `title_em`（可选）：标题中需要强调的子串，必须出现在 `title` 里。
- `hero_art`（可选）：`theme/hero/<name>.html` 的 hero 装饰。
- `format`（可选）：`markdown`（默认）或 `html`。富交互图表迁移文章用 `html`。
- `toc`（可选）：`[{ id, label }]`，生成文章页顶部章节导航。
- `related` / `supersedes`（可选）：其他文章的 slug。

示例见 `articles/national-team/why.md`。

## 写作

```bash
npm install
npm run validate   # 校验 frontmatter、slug、module、cover、toc、related
npm run build      # 生成 dist/site、dist/content.json、dist/articles/
```

本地预览：

```bash
python3 -m http.server 8090 --directory dist/site
# 注意：文章内资源路径是 /articles/assets/...，预览时建议把 dist/site 挂到 /articles/ 下
```

最简预览方式：

```bash
rm -rf /tmp/quant-preview && mkdir -p /tmp/quant-preview
cp -r dist/site /tmp/quant-preview/articles
python3 -m http.server 8090 --directory /tmp/quant-preview
# 打开 http://127.0.0.1:8090/articles/
```

## 生成物契约

### `dist/content.json`

给 landing、小程序、App、公众号使用的清单：

```json
{
  "version": "0.1.0",
  "generated_at": "2026-12-13T...",
  "site": "https://www.wukongquant.top",
  "articles": [
    {
      "slug": "national-team",
      "url": "/articles/national-team/",
      "canonical": "https://www.wukongquant.top/articles/national-team/",
      "title": "...",
      "kind": "why",
      "kind_label": "为什么做",
      "module": "national-team",
      "module_title": "国家队动向",
      "series": "national-team",
      "themes": ["国家队", "ETF", "方法论"],
      "question": "...",
      "thesis": "...",
      "why": "...",
      "summary": "...",
      "published_at": "2026-12-13",
      "updated_at": "2026-12-13",
      "data_as_of": "2026-12-04",
      "boundary": "...",
      "cover": "/articles/assets/national-team-cover.png",
      "reading_time": 12,
      "status": "active"
    }
  ],
  "modules": [
    {
      "key": "national-team",
      "title": "国家队动向",
      "why": "...",
      "article_count": 1
    }
  ],
  "libraries": [
    {
      "key": "buffett",
      "title": "巴菲特致股东信",
      "url": "/articles/buffett/",
      "count": 85,
      "count_en": 75,
      "year_start": 1957,
      "year_end": 2022
    }
  ]
}
```

### `dist/articles/<slug>.json`

单篇消费：

```json
{
  "...": "同上 metadata",
  "html": "<main>...</main>",
  "markdown": "原始正文（不含 frontmatter）"
}
```

### `dist/site`

规范 HTML 站，挂到站点 `/articles/`：

- `/articles/`：文章列表
- `/articles/<slug>/`：文章页
- `/articles/modules/<module>/`：模块系列页（Why / 研究 / 设计 / 发布）
- `/articles/buffett/`：巴菲特致股东信书信库（索引 + 85 个双语阅读页 + `letters.json`）
- `/articles/assets/...`：图片
- `/articles/sitemap.xml`、`/articles/feed.xml`、`/articles/robots.txt`

## 多前端消费

- **Dashboard**：构建时 checkout 固定 release，把 `dist/site` 放到 `dist/articles/`；landing 读取 `dist/content.json` 生成文章卡片。
- **小程序 / App / 公众号**：读 `dist/content.json` 或 `dist/articles/<slug>.json`，不依赖 HTML。
- **未来新前端**：同一份 manifest，不复制文章。

版本策略：发布时打 tag（例如 `content-v2026.12.1`），消费方固定 tag 或 commit；需要即时更新时由 dashboard 的 `repository_dispatch` 触发重建。

## Release & host pull（方案 A）

推 tag `content-vYYYY.MM.N` 会触发 `.github/workflows/release.yml`，发布三个不可变资产：

- `site.tar.gz`：`dist/site` + `content.json`，解压即站点根
- `content.json`：多前端清单
- `SHA256SUMS`：`site.tar.gz` 的校验和

主机上只做「下载 + 校验 + 解压 + 原子切换」，**不构建、不运行内容仓库代码**：

```bash
# 一次性安装
mkdir -p /root/quant-web/content/live
install -m 0755 scripts/pull-release.sh /root/quant-web/pull-content.sh
CONTENT_DIR=/root/quant-web/content LIVE_DIR=/root/quant-web/content/live /root/quant-web/pull-content.sh

# 每 5 分钟拉一次
echo '*/5 * * * * CONTENT_DIR=/root/quant-web/content LIVE_DIR=/root/quant-web/content/live /root/quant-web/pull-content.sh >> /root/quant-web/content-pull.log 2>&1' | crontab -
```

quant-web 容器**一次性**加挂载（挂 `live` 这个**真实目录**，不是 `current` symlink）：

```bash
-v /root/quant-web/content/live:/usr/share/nginx/html/articles:ro
```

为什么挂 `live` 而不是 `current`：Docker 在容器启动时就解析 bind mount 的 host 路径；如果挂 symlink，后续把 `current` 指向新 release 不会改变容器里的挂载。`LIVE_DIR` 模式用 `rsync --delay-updates` 把已验证的 release 同步进 `live`，容器挂载不变、nginx 下次请求就读到新文件。

之后：

- 新增文章只同步宿主机 `/root/quant-web/content/live`，容器不重启；
- 回滚：`TAG=<old-release> LIVE_DIR=... pull-content.sh`，或手动 rsync 旧 release；
- 保留最近 `KEEP_RELEASES`（默认 5）个 release。

nginx 的 `/articles/` location 已经在本仓库对应模板里；公网 254.11 的模板副本需要一次性同步。

### ACR content image（国内推荐）

GitHub Release 资产从国内下载不稳定，所以 release workflow 在配置了
`ALIYUN_USER` / `ALIYUN_TOKEN` 时，还会把同一份静态树推成 ACR 镜像：

- `crpi-gv3f6mfcrw75qane.cn-hangzhou.personal.cr.aliyuncs.com/wukongquant/quant-content:<tag>`
- `...:latest`

主机侧优先用镜像拉取（ACR 已经是 quant-web 镜像的来源，主机已有登录）：

```bash
CONTENT_IMAGE=crpi-gv3f6mfcrw75qane.cn-hangzhou.personal.cr.aliyuncs.com/wukongquant/quant-content:latest \
CONTENT_DIR=/root/quant-web/content \
LIVE_DIR=/root/quant-web/content/live \
/root/quant-web/pull-content.sh
```

`pull-release.sh` 会 `docker pull` → `docker create` → `docker cp /site` →
rsync 到 `live`；GitHub Release 路径保留给公开消费和没有 ACR 登录的环境。
需要在 `quant-content` repo 配置 `ALIYUN_USER` / `ALIYUN_TOKEN` secrets；
未配置时 release workflow 会跳过镜像推送，不影响 GitHub Release。

没有配置 secrets 时，从有 ACR 登录的机器手动推：

```bash
npm run build
rm -rf release && mkdir release
cp -r dist/site/. release/
cp dist/content.json release/content.json
ACR=crpi-gv3f6mfcrw75qane.cn-hangzhou.personal.cr.aliyuncs.com
docker build -f Dockerfile.content \
  -t "$ACR/wukongquant/quant-content:<tag>" \
  -t "$ACR/wukongquant/quant-content:latest" .
docker push "$ACR/wukongquant/quant-content:<tag>"
docker push "$ACR/wukongquant/quant-content:latest"
```

## 发布流程

1. 在 `llm-wiki` 写草稿、证据、Why 决策（替代方案、kill criteria）。
2. 蒸馏成公开版，放到 `articles/<module>/<kind>.md`，补齐 frontmatter。
3. PR → CI 跑 `validate` + `build`。
4. merge → 打 tag / 发布 artifact。
5. dashboard 和其他前端按固定版本更新。

发布检查：

- [ ] `question` / `thesis` / `why` 写清楚了
- [ ] 数据截止日 `data_as_of`
- [ ] 边界 `boundary`
- [ ] 不荐股、不承诺收益
- [ ] 不含真实仓位、账户、未公开信号
- [ ] slug 稳定，旧文章不删除（用 `status: superseded`）

## 当前内容

- `articles/national-team/why.md`：国家队动向；slug `national-team`，保持线上 `/articles/national-team/` 不变。正文为 `format: html`，因为包含从现有页面迁移的交互图表；普通新文章用 Markdown 即可，图表可作为 raw HTML 嵌入。
- `articles/global-market-brief/why.md`：全球市场简报；slug `global-market-brief`，URL `/articles/global-market-brief/`。`format: html`，含 5 张布局化图表与深色顶图。
- `articles/market-analysis/why.md`：AI大盘分析；slug `market-analysis`，URL `/articles/market-analysis/`。`format: html`，含 4 张布局化图表与深色顶图。
- `library/buffett/`：巴菲特致股东信书信库，URL `/articles/buffett/`。85 封中文译本 + 75 封英文原文（英文汇编合并切分后与中文一一配对；中文多 10 封未单列合伙信），支持中英切换、目录、搜索、上下篇和字号调节。来源与版权说明见 `library/buffett/README.md`。
