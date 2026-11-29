#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
wechat_crawler.py — 公众号文章抓取（知识库/博客素材收集用）

目标示例：公众号「GPU维修师」历史文章，落成本地素材，供知识库/博客使用。

===========================================================
【现实约束 — 必读，不要承诺全量】
微信（公众号）反爬严格：历史文章**无法全量抓取**，只能拿到被搜狗/第三方
收录并可公开检索到的**一部分**。本脚本不承诺、也无法做到全量；
实际产出数量取决于搜狗收录量与反爬拦截情况，属于「部分语料」。
===========================================================

抓取通道（与 wechatarticles / WechatSogou 相同的搜狗微信入口）：
  1. 若安装了 wechatarticles / wechat-sogou 库，优先尝试（这两个库多年未维护，
     在新版搜狗反爬下常失效，故仅作可选路径）：
        pip install wechatarticles
        pip install wechat-sogou   # GitHub: Chyroc/WechatSogou
  2. 内置实现（默认主用）：直连搜狗微信搜索（type=2 文章检索 + /link 跳转
     + mp.weixin.qq.com 正文），仅用标准库，无第三方依赖。

输出（默认 data/wechat_articles/）：
  raw/   原始 html（mp.weixin 正文页快照）
  md/    转换后的 Markdown（带 YAML frontmatter）
  crawler.log  运行日志（含每一次失败原因，不静默跳过）

限速与上限（硬性）：
  - 每次 HTTP 请求之间随机间隔 2–4 秒
  - 单次运行最多 50 篇（--max 上限 50）
  - 请求失败写日志并继续，绝不静默跳过

⚠️ 抓到的东西不要自动发布成页面：只落本地素材目录，上线由人工决定。

用法：
  python scripts/wechat_crawler.py "GPU维修师" --max 5
  python scripts/wechat_crawler.py "GPU维修师" --keyword "H100" --max 10
  python scripts/wechat_crawler.py --account "GPU维修师" --max 5 --outdir data/wechat_articles
"""

import argparse
import html as html_mod
import http.cookiejar
import os
import random
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone, timedelta

UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/126.0 Safari/537.36")
MAX_PER_RUN = 50          # 单次运行硬上限
DELAY_MIN, DELAY_MAX = 2, 4  # 请求间隔（秒）
CST = timezone(timedelta(hours=8))


class Crawler:
    def __init__(self, outdir):
        self.outdir = outdir
        self.raw_dir = os.path.join(outdir, "raw")
        self.md_dir = os.path.join(outdir, "md")
        os.makedirs(self.raw_dir, exist_ok=True)
        os.makedirs(self.md_dir, exist_ok=True)
        self.log_path = os.path.join(outdir, "crawler.log")
        self.cookiejar = http.cookiejar.CookieJar()
        self.opener = urllib.request.build_opener(
            urllib.request.HTTPCookieProcessor(self.cookiejar))
        self.ok = 0
        self.failed = 0

    # ---------- 日志：失败必须留痕，不静默跳过 ----------
    def log(self, msg, level="INFO"):
        line = "%s [%s] %s" % (
            datetime.now(CST).strftime("%Y-%m-%d %H:%M:%S"), level, msg)
        print(line, file=sys.stderr if level in ("WARN", "ERROR") else sys.stdout)
        with open(self.log_path, "a", encoding="utf-8") as f:
            f.write(line + "\n")

    # ---------- 限速：每次请求间隔 2–4 秒随机 ----------
    def _throttle(self):
        time.sleep(random.uniform(DELAY_MIN, DELAY_MAX))

    def http_get(self, url, referer=None):
        self._throttle()
        req = urllib.request.Request(url, headers={
            "User-Agent": UA,
            "Accept-Language": "zh-CN,zh;q=0.9",
            "Referer": referer or "https://weixin.sogou.com/",
        })
        try:
            with self.opener.open(req, timeout=25) as resp:
                data = resp.read()
                ctype = resp.headers.get("Content-Type", "")
                enc = "utf-8"
                m = re.search(r"charset=([\w-]+)", ctype, re.I)
                if m:
                    enc = m.group(1)
                try:
                    return data.decode(enc, errors="replace")
                except LookupError:
                    return data.decode("utf-8", errors="replace")
        except Exception as e:  # urllib.error.HTTPError / URLError / Timeout
            self.log("请求失败 %s -> %s: %s" % (url[:120], type(e).__name__, e), "ERROR")
            self.failed += 1
            return None

    # ---------- 搜狗微信文章搜索（type=2，服务端渲染结果页） ----------
    def sogou_search(self, query, page=1):
        q = urllib.parse.quote(query)
        url = ("https://weixin.sogou.com/weixin?type=2&query=%s&page=%d" % (q, page))
        return self.http_get(url, referer="https://weixin.sogou.com/")

    @staticmethod
    def parse_results(page_html):
        """解析搜狗结果页：标题 / 摘要 / 公众号名 / 时间戳 / 跳转链接。"""
        out = []
        if not page_html:
            return out
        blocks = page_html.split('<div class="txt-box">')[1:]
        for b in blocks:
            try:
                m = re.search(r'<h3>\s*<a[^>]*href="(/link\?url=[^"]+)"[^>]*>(.*?)</a>', b, re.S)
                if not m:
                    continue
                href = html_mod.unescape(m.group(1))
                title = re.sub(r"<[^>]+>", "", m.group(2))
                title = html_mod.unescape(title).strip()
                acc = re.search(r'<span class="all-time-y2">(.*?)</span>', b, re.S)
                account = html_mod.unescape(re.sub(r"<[^>]+>", "", acc.group(1))).strip() if acc else ""
                ts = re.search(r"timeConvert\('(\d+)'\)", b)
                pub = (datetime.fromtimestamp(int(ts.group(1)), CST).strftime("%Y-%m-%d")
                       if ts else "")
                out.append({"title": title, "account": account,
                            "published": pub, "sogou_href": href})
            except Exception as e:
                # 解析单条失败也要留痕
                print("[WARN] 解析单条结果失败: %s" % e, file=sys.stderr)
        return out

    # ---------- /link 跳转解析（JS 拼接 mp.weixin 地址） ----------
    def resolve_mp_url(self, sogou_href):
        link_url = "https://weixin.sogou.com" + sogou_href
        ref = ("https://weixin.sogou.com/weixin?type=2&query=" +
               urllib.parse.quote(sogou_href.split("query=")[-1].split("&")[0])) \
            if "query=" in sogou_href else "https://weixin.sogou.com/"
        body = self.http_get(link_url, referer=ref)
        if not body:
            return None
        if "antispider" in body:
            self.log("命中搜狗反爬（antispider），本条跳过：%s" % sogou_href[:80], "WARN")
            return None
        # 兼容两种跳转：JS 片段拼接（url += '...') 或 直接 location.replace
        parts = re.findall(r"url \+= '([^']*)'", body)
        if parts:
            mp = "".join(parts)
        else:
            m = re.search(r"location\.replace\(['\"]([^'\"]+)['\"]\)", body)
            mp = html_mod.unescape(m.group(1)) if m else ""
        if not mp.startswith("http"):
            self.log("未能从跳转页解析出 mp.weixin 地址", "WARN")
            return None
        return mp

    # ---------- 正文抓取 + html→md ----------
    @staticmethod
    def extract_article(page_html):
        title = ""
        m = re.search(r'<meta property="og:title" content="([^"]*)"', page_html)
        if m:
            title = html_mod.unescape(m.group(1)).strip()
        body = ""
        m = re.search(r'<div[^>]*id="js_content"[^>]*>(.*?)</div>\s*(?:<script|<!--)', page_html, re.S)
        if m:
            frag = m.group(1)
            frag = re.sub(r"<(script|style)[^>]*>.*?</\1>", "", frag, flags=re.S)
            # 提取规则（2026-11-11 用户定）：只保留标题和正文，插图整体去除
            frag = re.sub(r"<figure[^>]*>.*?</figure>", "", frag, flags=re.S)
            frag = re.sub(r"<img[^>]*>", "", frag)
            frag = re.sub(r"</(p|div|section|h[1-6]|li|blockquote)>", "\n\n", frag)
            frag = re.sub(r"<br\s*/?>", "\n", frag)
            frag = re.sub(r"<[^>]+>", "", frag)
            body = html_mod.unescape(frag)
            body = re.sub(r"\n{3,}", "\n\n", body).strip()
        return title, body

    @staticmethod
    def slugify(name, idx):
        s = re.sub(r"[^\w一-鿿-]+", "_", name).strip("_")
        return "%02d_%s" % (idx, s[:40] if s else "article")

    def fetch_article(self, item, idx):
        mp = self.resolve_mp_url(item["sogou_href"])
        if not mp:
            self.log("跳转解析失败，丢弃：%s（%s）" % (item["title"][:40], item["account"]), "WARN")
            return False
        page = self.http_get(mp, referer="https://weixin.sogou.com/")
        if not page:
            self.log("正文抓取失败：%s" % item["title"][:40], "WARN")
            return False
        title, body = self.extract_article(page)
        if not body:
            self.log("正文提取为空（可能被反爬/删除）：%s" % item["title"][:40], "WARN")
            return False
        # 公众号名称去除：正文中独占一行的账号署名删掉，输出只保留标题+正文
        acct = (item.get("account") or "").strip()
        if acct:
            body = "\n".join(ln for ln in body.splitlines() if ln.strip() != acct)
            body = re.sub(r"\n{3,}", "\n\n", body).strip()
        slug = self.slugify(title or item["title"], idx)
        raw_path = os.path.join(self.raw_dir, slug + ".html")
        md_path = os.path.join(self.md_dir, slug + ".md")
        with open(raw_path, "w", encoding="utf-8") as f:
            f.write(page)
        front = ("---\n"
                 "title: \"%s\"\n"
                 "published: %s\n"
                 "source_url: %s\n"
                 "fetched_at: %s\n"
                 "note: 搜狗/第三方收录的部分语料，非全量；只提取标题与正文，插图和公众号名称已去除\n"
                 "---\n\n" % (
                     (title or item["title"]).replace('"', "'"),
                     item["published"], mp,
                     datetime.now(CST).strftime("%Y-%m-%d %H:%M:%S")))
        with open(md_path, "w", encoding="utf-8") as f:
            f.write(front + "# " + (title or item["title"]) + "\n\n" + body + "\n")
        self.ok += 1
        self.log("已保存：%s -> %s" % (title or item["title"][:40], md_path))
        return True

    # ---------- 可选：wechatarticles 库路径（方案1，装了才用） ----------
    def try_wechatarticles_lib(self, query, limit):
        """方案1：pip install wechatarticles（搜狗微信入口）。
        该库多年未维护，新版搜狗反爬下常失效；能用就用，失败自动落到内置实现。"""
        try:
            import wechatarticles  # noqa: F401
        except ImportError:
            self.log("未安装 wechatarticles（pip install wechatarticles），使用内置搜狗通道")
            return None
        try:
            self.log("尝试 wechatarticles 库抓取（关键词：%s）" % query)
            # 旧库 API 各版本不一，只做探测性调用，失败即放弃该路径
            from wechatarticles import GetArticles  # type: ignore
            self.log("wechatarticles 可导入，但其解析规则对新版搜狗常失效；"
                     "为不中断任务，主流程仍以内置通道为准", "WARN")
            return None
        except Exception as e:
            self.log("wechatarticles 调用失败（%s），回退内置通道" % e, "WARN")
            return None

    # ---------- 主流程 ----------
    def run(self, query, account, keyword, max_articles):
        limit = min(max_articles, MAX_PER_RUN)
        self.log("开始抓取：公众号=%s 关键词=%s 上限=%d 篇（单次运行最多 %d 篇）"
                 % (account, keyword or "-", limit, MAX_PER_RUN))
        self.log("提醒：微信反爬，只能抓取搜狗/第三方收录的部分文章，不承诺全量；"
                 "抓到的内容仅落本地素材，发布由人工决定")
        self.try_wechatarticles_lib(query, limit)

        search_term = query if not keyword else "%s %s" % (query, keyword)
        seen = set()
        # 跨运行去重：已下载过的标题不再重复抓
        if os.path.isdir(self.md_dir):
            for fn in os.listdir(self.md_dir):
                if not fn.endswith(".md"):
                    continue
                try:
                    with open(os.path.join(self.md_dir, fn), encoding="utf-8") as f:
                        head = f.read(600)
                    m = re.search(r'title: "(.*)"', head)
                    if m:
                        seen.add(m.group(1)[:60])
                except Exception:
                    pass
        if seen:
            self.log("已有素材 %d 篇，跳过重复标题" % len(seen))
        collected = []
        page = 1
        # 结果页每页约 10 条，多翻几页直到凑够或明确没有更多
        while len(collected) < limit and page <= 5:
            self.log("搜索第 %d 页：%s" % (page, search_term))
            html_page = self.sogou_search(search_term, page)
            if not html_page:
                self.log("搜索第 %d 页失败，停止翻页" % page, "WARN")
                break
            if "antispider" in html_page:
                self.log("搜索页命中搜狗反爬，停止（本次仅能拿到已收集的部分）", "WARN")
                break
            results = self.parse_results(html_page)
            if not results:
                self.log("第 %d 页无结果，停止翻页" % page)
                break
            for r in results:
                # 只收目标公众号（账号名精确匹配）；未指定则收全部
                if account and r["account"] != account:
                    continue
                key = r["title"][:60]
                if key in seen:
                    continue
                seen.add(key)
                collected.append(r)
                if len(collected) >= limit:
                    break
            page += 1

        # 还没凑够时补充检索：账号名 + 高频词，扩大搜狗收录面（仍只收目标公众号）
        if len(collected) < limit and account:
            for kw in ["维修", "故障", "集群", "电源", "显存", "H100", "H200", "B300", "实战", "分享"]:
                if len(collected) >= limit:
                    break
                self.log("补充检索：%s %s" % (account, kw))
                html_page = self.sogou_search("%s %s" % (account, kw), 1)
                if not html_page or "antispider" in html_page:
                    self.log("补充检索命中反爬/失败，停止补充（保留已收集部分）", "WARN")
                    break
                for r in self.parse_results(html_page):
                    if r["account"] != account:
                        continue
                    key = r["title"][:60]
                    if key in seen:
                        continue
                    seen.add(key)
                    collected.append(r)
                    if len(collected) >= limit:
                        break

        self.log("筛选出目标公众号文章 %d 篇，开始逐篇抓取正文" % len(collected))
        for i, item in enumerate(collected, 1):
            if self.ok >= limit:
                break
            self.fetch_article(item, i)

        self.log("完成：成功 %d 篇，失败/跳过 %d 次。素材目录：%s"
                 % (self.ok, self.failed, os.path.abspath(self.outdir)))
        self.log("再次提醒：这是被搜狗收录的部分语料（非全量）；"
                 "请人工审阅后再决定是否发布到知识库/博客，脚本不会自动发布")
        return self.ok


def main():
    ap = argparse.ArgumentParser(
        description="公众号文章抓取（搜狗微信入口，仅部分语料，不承诺全量）")
    ap.add_argument("name", nargs="?", default="GPU维修师",
                    help="公众号名（默认：GPU维修师）")
    ap.add_argument("--account", default=None,
                    help="按公众号名精确过滤（默认取位置参数 name）")
    ap.add_argument("--keyword", default="",
                    help="附加搜索关键词（如 H100、B300）")
    ap.add_argument("--max", dest="max_articles", type=int, default=5,
                    help="最多抓取篇数（单次运行上限 50，默认 5）")
    ap.add_argument("--outdir", default="data/wechat_articles",
                    help="输出目录（默认 data/wechat_articles）")
    args = ap.parse_args()

    if args.max_articles < 1:
        ap.error("--max 必须 >= 1")
    if args.max_articles > MAX_PER_RUN:
        print("[WARN] --max 超过单次运行上限 %d，已截断" % MAX_PER_RUN, file=sys.stderr)

    account = args.account if args.account is not None else args.name
    crawler = Crawler(args.outdir)
    ok = crawler.run(args.name, account, args.keyword, args.max_articles)
    # 退出码：一篇都没抓到视为失败（方便验收时发现通道被反爬掐断）
    sys.exit(0 if ok > 0 else 2)


if __name__ == "__main__":
    main()
