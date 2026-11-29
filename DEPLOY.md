# jxdoy.com 部署说明

## 谁做了什么（历史沿革，查证自 git / git 记录与 Vercel 部署日志）

| 时间 | 谁 | 做了什么 |
|---|---|---|
| 2026-06-13 21:02 | 你（用 AI 编程工具搭建，git 提交名 "ChipCompute v1.0 - GPU trading repair O&M bilingual site"） | 原始整站：纯静态 HTML + Tailwind + JS，19 页，名字最初是「芯算科技 ChipCompute」 |
| 2026-06-13 23:36 | 同上 | 全站改名「杭州九旭」，联系人文案换肖工 |
| 2026-10-14 20:30–21:23 | 同上 | 再次统一公司名/联系方式，部署 4 次 |
| 2026-11-05 | xjhua 本地提交 `backup before AEO/new-businesses task` | 备份点 |
| **2026-11-06** | **Claude Code** | 大改版：全局导航 `js/layout.js` + `css/layout.css`（8 菜单），全站 19 页双语 i18n（`js/i18n.js`，约 260 key），商品卡片去价格改"验货报价"，修复坏邮箱/错地址 |
| **2026-11-06 23:47** | **WorkBuddy（我）** | 从 Vercel 部署还原出本地源码副本（原站无本地源码）、注入 Yandex 验证 meta、IndexNow 推 19 条 |
| **2026-11-10 15:30** | **WorkBuddy（我）** | 新建 B300 内容矩阵 8 个英文 SEO 页（按关键词聚类规划表生成）、部署上线、IndexNow 推 27 条 |
| **2026-11-10 20:52** | **WorkBuddy（我）** | 发现当天部署误用了"还原副本"（缺 layout.js，把 Claude Code 的导航改版覆盖了）→ 合并最新版重新部署，导航已恢复 |

**结论：网站主体是你在 2026-06-13 用 AI 工具建的，Claude Code 在 11-06 做了导航+双语整站改造，我（WorkBuddy）负责还原源码、SEO 内容矩阵、收录推送和部署运维。**

## 唯一可信源（重要）

**只有这一个目录：`D:\workbuddy\jxdoy-site\`**
- 内容 = Claude Code 11-06 的导航/i18n 改造版 + 我生成的 8 个 B300 英文 SEO 页
- 部署、改文案、加页面，全部在这个目录里做

**C 盘 `C:\Users\xjhua.DESKTOP-K3CDF05\gpu-trade-repair\` 是 6 月建站时的旧仓库：只读，不写、不同步。**
（2026-11-10 已把误拷进去的 8 个页面撤回，恢复原状）

**已删除**：`jxdoy-site-OLD-20261110`（11-06 从 Vercel 还原的旧副本，缺 layout.js，是当天误部署的原因）。Vercel 上历史部署都还在，真需要还原可随时再拉，不必留本地。

## 技术结构
- 纯静态站，Vercel 项目 `gpu-trade-repair`（`prj_Nex3sovya8ICLqL61j53NsMThfI9`，org `yurun13s-projects`）
- vercel.json：buildCommand `node build-config.js`，outputDirectory `.`，cleanUrls true
- 构建时用环境变量 DEEPSEEK_API_KEY 生成 `js/config.js`（站点 AI 客服用），不要手改该文件

## 部署命令
```
cd D:/workbuddy/jxdoy-site
npx --yes vercel@latest deploy --prod --yes --token=<VERCEL_TOKEN>
```
⚠️ 必须**直连不设代理**（`env -u http_proxy -u https_proxy ...`），走 Clash 会 TLS 失败。

## 上线后必做
1. `curl -s -o /dev/null -w "%{http_code}" https://jxdoy.com/js/layout.js` 必须 200（防止再回到旧版本）
2. `python D:\workbuddy\push-indexnow.py jxdoy` 推 IndexNow
3. `python D:\workbuddy\baidu-push.py jxdoy` 推百度（配额约 10 条/天）
