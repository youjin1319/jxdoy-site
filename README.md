# jxdoy.com — 杭州九旭官网

GPU 运维 / GPU 交易 / 英伟达 GPU 维修培训 企业官网（静态站点，双语中英）。
唯一可信源：`D:\workbuddy\jxdoy-site`（git 已初始化）。

## 技术栈与目录结构

- **技术栈**：纯静态 HTML + 原生 JS + Tailwind CSS（CDN，页面内联 config）+ 自定义 CSS；无构建步骤、无框架、无后端。
- **部署**：Vercel（项目 `gpu-trade-repair`，`cleanUrls: true`，线上无 `.html` 后缀）。

```
jxdoy-site/
├── index.html            # 首页（业务板块锚点 #trade #repair #ops #contact 等）
├── training.html         # 英伟达GPU维修培训（课程/实拍图库/FAQ/报名）
├── trade-in.html         # 以旧换新 / 残值置换
├── hosting.html          # 机房托管
├── ops.html              # GPU 运维
├── product.html          # 产品交易列表
├── product/              # 产品详情页（a100 / h100 / rtx4090 / rtx4080s / a6000 …）
├── cases.html            # 案例
├── blog/                 # 技术知识库（文章 + index）
├── js/
│   ├── layout.js         # 全局导航注入（菜单/高亮/语言切换/jxCopy 复制助手）
│   ├── i18n.js           # 全站双语词条（核心词典 + 各页 i18n.register）
│   ├── config.js         # ⚠️ 由 build-config.js 生成，禁止手改
│   └── chatbot.js        # AI 客服浮窗
├── css/                  # style.css / layout.css / chatbot.css
├── assets/images/
│   ├── qr/wechat-qr.jpg  # 微信二维码（真实码，勿重压缩）
│   ├── training/         # 培训页实拍图（6 张）
│   └── products/ businesses/ logo.svg …
├── scripts/wechat_crawler.py   # 公众号语料采集（部分语料，勿自动发布）
├── data/wechat_articles/       # 爬虫产出（raw/ + md/）
├── sitemap.xml / llms.txt      # SEO / GEO 索引资产
├── _CHANGELOG.md               # 协作变更日志（改前必读、改后必写）
├── CLAUDE.md                   # AI 协作规范
└── DEPLOY.md                   # 部署说明
```

## 页面与路由

| 线上路由 | 文件 | 说明 |
|----------|------|------|
| `/` | index.html | 首页：四大业务 + 产品 + 案例 + 联系 |
| `/training` | training.html | GPU 维修培训（课程/图库/FAQ/报名） |
| `/trade-in` | trade-in.html | 以旧换新（品类/互换规则/估价流程） |
| `/hosting` | hosting.html | 机房托管（三档服务） |
| `/ops` | ops.html | GPU 运维（巡检/标准/全包） |
| `/product` | product.html | 产品交易列表 |
| `/product/a6000` 等 | product/*.html | 产品详情 |
| `/cases` | cases.html | 维修案例 |
| `/blog`、`/blog/<slug>` | blog/ | 技术知识库 |

导航顺序：产品 / 维修 / 运维 / 案例 / 关于 / 知识库 / 以旧换新 / 机房托管 / 维修培训 / 联系我们 / [立即咨询]。

## 本地预览

```bash
cd D:/workbuddy/jxdoy-site
npx serve .        # 或任意静态服务器；cleanUrls 下访问 /training 等无后缀路径
```

## 部署

```bash
# token 通过环境变量/命令行传入，⚠️ 不要写进任何仓库文件
export VERCEL_TOKEN=<向用户要>
cd D:/workbuddy/jxdoy-site
env -u http_proxy -u https_proxy -u HTTP_PROXY -u HTTPS_PROXY -u all_proxy -u ALL_PROXY \
  npx --yes vercel@latest deploy --prod --yes --token=$VERCEL_TOKEN
```

- **必须直连部署**（走 Clash 代理会 TLS 握手失败），故用 `env -u` 剥离代理变量。
- 部署后必验：`curl https://jxdoy.com/js/layout.js` 应 200；再跑 `python D:/workbuddy/push-indexnow.py jxdoy`、`python D:/workbuddy/baidu-push.py jxdoy`（百度约 10 条/天配额）。
- 详见 `DEPLOY.md`。

## 联系方式配置位置

全站统一四渠道：电话/微信/WhatsApp `13325714313`，邮箱 `xjhua188@gmail.com`，WhatsApp 链接 `https://wa.me/8613325714313`。

| 内容 | 位置 |
|------|------|
| 微信二维码图 | `assets/images/qr/wechat-qr.jpg`（真实码，原样使用） |
| 页脚联系方式行 | 各页 footer（HTML 内，四行：电话/微信+复制/WhatsApp/邮箱） |
| 联系区块/卡片 | index/training/trade-in/hosting/ops 各页 `#contact` 区 |
| 培训页咨询弹窗 | `training.html` `#consult`（WhatsApp/微信/邮箱/电话四渠道，移动端优先 WhatsApp/微信） |
| 双语词条 | `js/i18n.js`（`contact.*`、`training.modal.*` 等） |
| 复制按钮 | `.copy-btn` + `jxCopy()`（`js/layout.js`），改号码时同步 `data-copy` 属性 |

## 图片规范

- 二维码：只放 `assets/images/qr/wechat-qr.jpg`，**不重压缩**；引用统一 `alt="微信二维码，扫码添加杭州九旭"` + `loading="lazy" decoding="async"`。
- 培训实拍图：`assets/images/training/`，语义英文文件名，`alt` 中文描述，页面加 `loading="lazy"`；图库点击放大用纯 CSS `:target`，不引第三方灯箱库。
- 产品图 `object-contain` 不拉伸变形；页面外链图片一律禁止（保持零外链素材）。
- 配色底线：工业蓝黑 `#00d4ff / #2563eb`，**禁止紫色**；新图/新样式勿引入紫。

## SEO / GEO 资产

- `sitemap.xml`：27+ 条 URL，改动页面后更新 `lastmod`。
- `llms.txt`：面向 LLM 的站点要点（业务/品类/互换规则/托管范围/联系方式），内容变动需同步。
- 结构化数据：Organization / WebSite / BreadcrumbList / Course / FAQPage / Service / Product / WebPage(primaryImageOfPage)，内嵌各页 `<script type="application/ld+json">`，改价格或 FAQ 时同步 JSON-LD。

## 公众号爬虫（scripts/wechat_crawler.py）

```bash
python scripts/wechat_crawler.py GPU维修师 --max 5
# 选项：--account 公众号名 / --keyword 关键词 / --max 篇数(≤50) / --outdir 输出目录
```

- 输出 `data/wechat_articles/`（`raw/` 原始 HTML + `md/` 正文 Markdown），2–4 秒随机间隔，失败记日志不静默跳过，跨次运行自动按标题去重。
- **限制（务必知悉）**：微信反爬严格，只能拿到搜狗/第三方已收录的**部分语料**，永远不要承诺「全量抓取」；搜狗命中反爬时脚本自动降级保留已抓部分。
- **抓到的内容不自动发布**——是否上线成页面由人工决定。

## 协作与文档

- `CLAUDE.md`：AI 协作规范（红线/流程）。
- `_CHANGELOG.md`：协作变更日志——**改前看占用、改后补记录并清占用**。
- `DEPLOY.md`：部署细节与故障处理。
