# jxdoy.com 项目说明（给 AI 编码工具读）

> 这个文件是给 Claude Code / Cursor 等工具自动读取的项目约定。开工前先读完，别踩坑。

## 一、这是唯一可信目录

- **本站源码只有这一份：`D:\workbuddy\jxdoy-site\`**
- C 盘 `C:\Users\xjhua.DESKTOP-K3CDF05\gpu-trade-repair\` 是 2026-06 建站时的旧仓库，**已废弃**：
  - 里面缺 8 个 B300 英文 SEO 页
  - **千万不要从那个目录部署**，一部署就会把线上的 B300 页面和导航改版全部覆盖掉
- 用户要求：所有产出、所有改动都落在 `D:\workbuddy\`，不要写 C 盘

## 二、项目结构

- 纯静态站：HTML + 原生 JS + 自写 CSS（**不用 Tailwind 构建链**）
- 根页面：`index.html`、`trade-in.html`、`hosting.html`、`ops.html`、`cases.html`、`product.html`、`training.html`
- 子目录：`product/`（机型详情）、`blog/`（技术知识库文章）
- `js/layout.js` + `css/layout.css`：全局导航（9 菜单 + 立即咨询 + 中/EN 切换），**所有页面都靠它**，删了全站导航就没了
- `js/i18n.js`：全站双语（约 260 个 key + 每页 `i18n.register()` 分页词条）
- B300 内容矩阵 8 页（英文 SEO 落地页，自带内联 `<style>`，深色主题，独立于主站样式）：
  `b300-gpu-server`、`b300-gpu-server-price`、`enterprise-gpu-servers`、`b300-gpu-comparison-review`、
  `b300-gpu-server-oem-comparison`、`b300-platform-form-factors-hgx-nvl8-sxm6`、
  `b300-gpu-specs-datasheet`、`b300-gpu-power-consumption-tdp`
- `js/config.js` 由 `node build-config.js` 依据环境变量 `DEEPSEEK_API_KEY` 生成（站点 AI 客服），**不要手改**
- `sitemap.xml` 现有 27 条，新增页面必须同步加进去

## 三、部署（必须直连，不能走代理）

```bash
cd D:/workbuddy/jxdoy-site
env -u http_proxy -u https_proxy -u HTTP_PROXY -u HTTPS_PROXY -u all_proxy -u ALL_PROXY \
  npx --yes vercel@latest deploy --prod --yes --token=<VERCEL_TOKEN>
```

- Vercel 项目：`gpu-trade-repair`（`prj_Nex3sovya8ICLqL61j53NsMThfI9`），域名 jxdoy.com
- 走 Clash 代理会 TLS 握手失败，必须 `env -u` 清掉代理变量
- token 向用户要，不要写进任何文件

## 四、部署后必做三件事

```bash
curl -s -o /dev/null -w "%{http_code}\n" https://jxdoy.com/js/layout.js   # 必须 200
python D:/workbuddy/push-indexnow.py jxdoy                                # IndexNow 推送
python D:/workbuddy/baidu-push.py jxdoy                                   # 百度推送（配额约 10 条/天）
```

`js/layout.js` 返回 404，说明部署成了旧版本，必须回滚重部署。

## 五、改内容时的约定

1. 改文案：中英双语要同步改（`data-i18n` 对应的中文 + `i18n.register` 里的英文）
2. 加新页面：写进 `sitemap.xml`、跑一次 IndexNow、必要时跑百度推送
3. B300 等 SEO 落地页：保持 500-800 词、含数据表格、含 FAQ + `Article`/`FAQPage` JSON-LD、含 canonical
4. 涉及出口管制、禁售、合规灰区这类敏感话题：**只能写进 1v1 私域话术，不要放在公网页面**
5. 价格不写死数字，只写"影响价格的因素 + 询价"（B2B 报价随时变）

## 六、两个 AI 共用这份代码 —— 协作协议（必读）

这个站同时由 **WorkBuddy** 和 **Claude Code** 维护，共用这个目录。为避免互相覆盖：

1. **开工前**：读 `_CHANGELOG.md`，看"当前占用"有没有别人在改；改的是同一批文件就先停下问用户
2. **开工时**：在 `_CHANGELOG.md` 的"当前占用"填上自己的名字、时间、涉及文件
3. **改完**：必须提交 git（这个目录已初始化仓库）
   ```bash
   git add -A
   git -c user.name="claude-code" -c user.email="agent@local" commit -m "content: 首页文案调整"
   ```
4. **提交后**：在 `_CHANGELOG.md` 变更记录表格顶部加一行，并把"当前占用"清回"无"
5. **有冲突**：`git log --oneline -5` + `git diff` 先查清，不要直接覆盖别人的改动；拿不准就问用户
6. **不要做的事**：不要从 C 盘旧仓库部署；不要 `git reset --hard` 掉别人的未提交改动（先 stash）
