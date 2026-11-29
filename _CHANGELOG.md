# 协作变更日志 · jxdoy.com

> 这个站由**两个 AI 共用一份代码**（WorkBuddy 与我、Claude Code）。改之前先看这里，改完必须补记录。
> 目录：`D:\workbuddy\jxdoy-site`（唯一可信源，git 已初始化）

## 一、当前占用（开工前看一眼，改完清空）

```
无
```

**规则**：谁开始改，先把上面三行填上；改完提交后清回"无"。看到有别人占用、且改的是同一批文件 → 先停下，让肖确认。

## 二、变更记录（倒序，最新的写最上面）

| 时间 | 谁 | 改了什么 | 涉及文件 | 已部署 |
|---|---|---|---|---|
| 2026-11-11 | Claude Code | 培训板块从单页迁入 /training/ 独立目录 7 页：index/basic/intermediate/advanced/compare/hangzhou/enterprise（复用原 head/CSS/图库/咨询弹窗/GA4+Clarity，各页 JSON-LD：Course/CourseInstance 无 offers、BreadcrumbList、FAQPage、EducationalOrganization/Place）；training.html 跳转页因与 training/ 目录同名遮蔽（Vercel 把 /training、/training/ 都解析到 training.html，造成自跳转死循环）已删除，旧 URL 由 cleanUrls 308 + vercel.json redirect（/training.html→/training/ permanent）兜底；layout.js「维修培训」改指 /training/（菜单顺序未动）；sitemap 去 training.html 加 7 条；llms.txt/chatbot.js 链接同步；index/ops/hosting 各加一条 → /training/enterprise 内链（含双语 key）；三班页底部互链+compare；内容按简报口径：40/60/80+5 课时不写 18/36、无学费数字、无开班日期、无就业/收入承诺 | training/(7页新)、training.html(删)、vercel.json、js/layout.js、js/i18n.js、js/chatbot.js、sitemap.xml、llms.txt、index.html、ops.html、hosting.html | 是 |
| 2026-11-11 22:10 | WorkBuddy | 全站注入 GA4（G-GLPMJ9Z9G1）+ Microsoft Clarity（zc05idord1），插在 `</head>` 前，未改任何原有内容 | 全部 31 个 html | 是 |
| 2026-11-11 | Claude Code | 第四轮6项：①电话/WhatsApp全站改国际格式 +86（21文件，微信号仍留裸号+data-copy不动，JSON-LD保留+86-格式）；②仓库瘦身：爬虫语料 data/wechat_articles/ 与 图片/ 移出git跟踪并加 .gitignore（历史blob不动保hash稳定）；③公众号提取规则改为只取标题+正文（去插图、去公众号名称），既有4篇语料按新规则清理；4篇干货按博客优化布局发布到知识库（blog新增4页+index卡片/JSON-LD+sitemap+llms.txt）；④维修培训图库加2张实拍图（GPU封装基板检测、主板供电维修特写，8图4列布局）；⑤其余原样未动；⑥直接部署 | 全站21文件电话格式、scripts/wechat_crawler.py、data/wechat_articles/(md清理)、blog/×5、sitemap.xml、llms.txt、training.html、js/i18n.js、.gitignore | 是 |
| 2026-11-11 | Claude Code | 4项修正：导航「关于我们」移到「维修培训」与「联系我们」之间（顺序定稿冻结，见 layout.js 注释，今后不得变动）；微信二维码按用户新图重新加载（原样替换）；修复「咨询学费与开班/咨询报名」按钮点击无反应（main.js 平滑滚动拦截了 #hash 导致 :target 弹窗不触发，已放行 jx-modal/jx-lightbox，图集放大同因修复） | js/layout.js、js/main.js、assets/images/qr/wechat-qr.jpg | 是 |
| 2026-11-11 | Claude Code | 第二轮：培训页咨询弹窗4渠道+真微信二维码+全站四渠道联系方式(双语)+导航顺序调整(联系我们置后)+高亮精确匹配修复+培训页6张实拍图库(CSS灯箱)+FAQ扩到11条+training/trade-in/hosting/ops内链互通+FAQPage/Service/WebPage结构化数据+sitemap 27条+llms.txt扩充+公众号爬虫(部分语料,不自动发布)+设计体检(去紫色#2563eb、导航10项溢出断点修复、移动触控目标)+README.md | training.html、index.html、hosting.html、ops.html、trade-in.html、blog/(7页)、js/i18n.js、js/layout.js、css/(3个)、product/*.html(12配置+徽章)、assets/images/(qr/+training/+9个SVG去紫)、sitemap.xml、llms.txt、scripts/wechat_crawler.py、data/wechat_articles/、README.md(新) | 是 |
| 2026-11-10 23:30 | Claude Code | 6 项调整+新增维修培训栏目：删配件(cooler)、去「按残值」、修导航点击bug、导航高亮当前项、新增 training.html(初中高三班/SEO+GEO+AEO)、招牌与公司介绍四大业务、聊天机器人/llms.txt 同步 | index.html、trade-in.html、product.html、product/cooler.html(删)、training.html(新)、js/layout.js、js/i18n.js、js/chatbot.js、css/layout.css、sitemap.xml、llms.txt、assets/images/products/ | 是 |
| 2026-11-10 21:25 | WorkBuddy | 建立协作基线：git 初始化 + 本日志 | 全站 | 否（仅仓库操作） |
| 2026-11-10 20:52 | WorkBuddy | 合并最新版重部署（恢复 layout.js 导航）+ 8 个 B300 页上线 | index/blog/js/css/sitemap + b300*.html | 是 |
| 2026-11-10 15:30 | WorkBuddy | 新增 B300 内容矩阵 8 个英文 SEO 页 | b300-*.html、enterprise-gpu-servers.html | 是 |
| 2026-11-06 | Claude Code | 全局导航 layout.js/layout.css + 全站双语 i18n + 卡片去价格 | 全部 19 页、js/、css/ | 是 |

## 三、每次改完的必做动作

```bash
cd D:/workbuddy/jxdoy-site
git add -A
git -c user.name="<你是谁>" -c user.email="agent@local" commit -m "<type>: <一句话说明>"
```

`<你是谁>` 写 `workbuddy` 或 `claude-code`；`<type>` 用 `content` / `seo` / `feat` / `fix` / `i18n`。

## 四、冲突了怎么办

1. `git log --oneline -5` 看最近谁改了什么
2. `git diff` 看当前未提交的改动是谁的（`git stash list` 也能看出）
3. 不确定就直接问肖：**"这处改动是谁做的、要保留哪一版"**，不要自己猜着覆盖
4. 最坏情况回滚：`git checkout -- <文件>` 回到上次提交；整站回滚 `git reset --hard <commit>`（会丢未提交改动，先 `git stash`）
