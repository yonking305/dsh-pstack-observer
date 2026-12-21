#!/usr/bin/env python3
"""Check that the HTML edition keeps the guide's content and stays self-contained."""

from pathlib import Path
import re
import sys

from lxml import html as lxml_html
from markdown_it import MarkdownIt

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "pstack-使用指南.md"
HTML_FILE = ROOT / "pstack-使用指南.html"

checks = []


def check(label, passed, detail):
    checks.append(bool(passed))
    print(f"[{'PASS' if passed else 'FAIL'}] {label}: {detail}")


source = SOURCE.read_text(encoding="utf-8")
document_text = HTML_FILE.read_text(encoding="utf-8")
doc = lxml_html.fromstring(document_text)
article = doc.get_element_by_id("guide-content")
chapters_md = source[source.index("## 一、") :].strip() + "\n"
md = MarkdownIt("commonmark", {"html": True}).enable("table")
tokens = md.parse(chapters_md)

check("doctype and language", document_text.lstrip().lower().startswith("<!doctype html>") and doc.get("lang") == "zh-CN", f"lang={doc.get('lang')}")
check("title and generator metadata", "pstack 使用指南" in doc.xpath("string(//title)") and "guide/build.py" in doc.xpath("string(//meta[@name='generator']/@content)"), doc.xpath("string(//title)"))
check("no external scripts, styles, images, or frames", len(doc.xpath("//script[@src] | //link[@rel='stylesheet'] | //img[@src] | //iframe | //video | //audio")) == 0, "0 external asset elements")
check("one inline stylesheet block and two inline scripts", len(doc.xpath("//style")) == 1 and len(doc.xpath("//script[not(@src)]")) == 2, f"style={len(doc.xpath('//style'))}, scripts={len(doc.xpath('//script[not(@src)]'))}")
check("no unresolved template markers", not re.search(r"__(?:CSS|TOC|ARTICLE|JS|PREFACE|SEARCH_ICON)__", document_text), "none")

h2s = article.xpath("./h2")
h3s = article.xpath("./h3")
all_ids = doc.xpath("//*[@id]/@id")
check("twelve chapter headings", len(h2s) == 12 and [h.get("id") for h in h2s] == [f"ch-{i}" for i in range(1, 13)], len(h2s))
check("fifty-five numbered subsections", len(h3s) == 55 and all(re.fullmatch(r"sec-\d+-\d+", h.get("id", "")) for h in h3s), len(h3s))
check("all ids unique", len(all_ids) == len(set(all_ids)), f"{len(all_ids)} ids")

toc_ids = [link.get("href")[1:] for link in doc.xpath("//aside//a[starts-with(@href, '#')]") if link.get("href") != "#cover"]
heading_ids = [h.get("id") for h in article.xpath("./h2 | ./h3")]
check("sidebar links match all headings in order", toc_ids == heading_ids, f"{len(toc_ids)} links")

check(
    "chapters visibly labelled without duplicate section numbers",
    all(h.xpath("./span[contains(@class,'chapter-meta')]") for h in h2s)
    and all(h.xpath("./span[contains(@class,'section-no')]") for h in h3s)
    and all(
        h.text_content().strip().startswith(h.get("id").removeprefix("sec-").replace("-", "."))
        and not h.text_content().strip().startswith(
            h.get("id").removeprefix("sec-").replace("-", ".") * 2
        )
        for h in h3s
    ),
    "chapter badges and single section numbers present",
)

token_counts = {
    "paragraph": sum(t.type == "paragraph_open" and not t.hidden for t in tokens),
    "list_item": sum(t.type == "list_item_open" for t in tokens),
    "strong": sum(c.type == "strong_open" for t in tokens if t.children for c in t.children),
    "inline_code": sum(c.type == "code_inline" for t in tokens if t.children for c in t.children),
    "link": sum(c.type == "link_open" for t in tokens if t.children for c in t.children),
}
html_counts = {
    "paragraph": len(article.xpath(".//p")),
    "list_item": len(article.xpath(".//li")),
    "strong": len(article.xpath(".//strong")),
    "inline_code": len(article.xpath(".//code[not(ancestor::pre)]")),
    "link": len(article.xpath(".//a")),
}
check("paragraphs, list items, emphasis, inline code, and links preserved", token_counts == html_counts, f"markdown={token_counts}, html={html_counts}")

fence_pattern = re.compile(r"^```([^\n]*)\n(.*?)\n```[ \t]*$", re.M | re.S)
fences = fence_pattern.findall(chapters_md)
blocks = article.xpath(".//figure[contains(@class,'code-block')]")
block_langs = [b.get("data-lang") for b in blocks]
block_texts = [b.xpath("string(.//pre/code)").rstrip("\n") for b in blocks]
check("all twenty-four code blocks preserved verbatim", len(fences) == 24 and len(blocks) == 24 and [lang for lang, _ in fences] == block_langs and [text for _, text in fences] == block_texts, len(blocks))
check("every code block has a copy control", len(article.xpath(".//button[contains(@class,'copy-code')]")) == 24 and len(blocks) == 24, len(article.xpath(".//button[contains(@class,'copy-code')]")))

tables = article.xpath(".//table")
wrappers = article.xpath("./div[contains(@class,'table-shell')]")
tokens_tables = {
    "table": sum(t.type == "table_open" for t in tokens),
    "tr": sum(t.type == "tr_open" for t in tokens),
    "th": sum(t.type == "th_open" for t in tokens),
    "td": sum(t.type == "td_open" for t in tokens),
}
html_tables = {
    "table": len(tables),
    "tr": len(article.xpath(".//table//tr")),
    "th": len(article.xpath(".//table//th")),
    "td": len(article.xpath(".//table//td")),
}
check("all twenty-two tables and every row and cell preserved", tokens_tables == html_tables and len(wrappers) == 22, f"markdown={tokens_tables}, html={html_tables}")
check("every table wrapped and keyboard-scrollable", all(t.getparent().get("role") == "region" and t.getparent().get("tabindex") == "0" and "数据表" in t.getparent().get("aria-label", "") for t in tables), f"{len(wrappers)} wrappers")

task_items = article.xpath(".//li[contains(@class,'task-item')]")
check("eight checklist items rendered as task rows", len(task_items) == 8 and all(li.xpath("./span[contains(@class,'task-box')]") for li in task_items) and "[ ]" not in article.text_content(), len(task_items))
external = article.xpath(".//a[starts-with(@href,'http')]")
check("nine source links open safely in a new tab", len(external) == 9 and all(a.get("target") == "_blank" and "noopener" in a.get("rel", "") for a in external), len(external))

preface = doc.xpath("//section[contains(@class,'preface')]")
check("preface keeps baseline, reading focus, and count note", len(preface) == 1 and all(s in preface[0].text_content() for s in ["核对基线", "先记住一句话", "数量口径", "22 个"]), "three preface blocks")
check("hero facts agree with source edition", all(s in doc.xpath("string(//section[contains(@class,'cover')])") for s in ["dsh-pstack 0.6.0", "pstack 0.15.51", "2026-12-21", "22", "24", "60"]), "version, date, counts")
check("article ends with source list heading", h3s[-1].get("id") == "sec-12-2" and "主要来源" in h3s[-1].text_content() and len(external) == 9, h3s[-1].get("id"))

passed = sum(checks)
result = "PASS" if all(checks) else "FAIL"
print(f"\nRESULT: {result} ({passed}/{len(checks)} checks)")
sys.exit(0 if all(checks) else 1)
