#!/usr/bin/env python3
"""Recheck the guide's counts, names, rule ids, and Markdown shape."""

from pathlib import Path
import os
import re
import sys

ROOT = Path(__file__).resolve().parent
GUIDE = ROOT / "pstack-使用指南.md"
HOME = Path(os.environ.get("DSH_HOME") or Path.home() / ".dsh")
PKG = HOME / "profiles/desktop/node_modules/dsh-pstack/dist/pstack"

checks = []


def check(label, passed, detail):
    checks.append(passed)
    print(f"[{'PASS' if passed else 'FAIL'}] {label}: {detail}")


def section(start, end):
    return text.split(start, 1)[1].split(end, 1)[0]


def data_rows(block):
    return [line for line in block.splitlines() if line.startswith("|")][2:]


if not GUIDE.is_file() or not PKG.is_dir():
    print(f"missing guide or package: {GUIDE} / {PKG}")
    sys.exit(2)

text = GUIDE.read_text(encoding="utf-8")
normalized = re.sub(r"[*`]", "", text)

playbooks = sorted(path.stem for path in (PKG / "skills/poteto-mode/playbooks").glob("*.md"))
principles = sorted(path.name for path in (PKG / "skills").glob("principle-*"))
skills = sorted(path.name for path in (PKG / "skills").iterdir() if path.is_dir())
work_skills = [name for name in skills if not name.startswith("principle-")]

check("playbook files on disk", len(playbooks) == 22, len(playbooks))
check("principle skills on disk", len(principles) == 24, len(principles))
check("pstack skills on disk", len(skills) == 60, len(skills))
check("work skill directories", len(work_skills) == 36, len(work_skills))
check(
    "all playbook filenames appear in guide",
    all(f"{name}.md" in text for name in playbooks),
    len(playbooks),
)
check(
    "all non-principle skill names appear in guide",
    all(name in text for name in work_skills),
    len(work_skills),
)

principle_titles = [
    "Laziness Protocol",
    "Foundational Thinking",
    "Redesign from First Principles",
    "Attack the Premise",
    "Subtract Before You Add",
    "Minimize Reader Load",
    "Outcome-Oriented Execution",
    "Experience First",
    "Exhaust the Design Space",
    "Build the Lever",
    "Model the Domain",
    "Boundary Discipline",
    "Type System Discipline",
    "Make Operations Idempotent",
    "Migrate Callers Then Delete Legacy APIs",
    "Separate Before Serializing Shared State",
    "Prove It Works",
    "Fix Root Causes",
    "Sequence Work into Verifiable Units",
    "Test Behavior, Not Implementation",
    "Explain the Number",
    "Guard the Context Window",
    "Never Block on the Human",
    "Encode Lessons in Structure",
]
missing_principles = [title for title in principle_titles if title not in normalized]
check("all 24 principle titles appear in guide", not missing_principles, missing_principles or 24)

guide_playbooks = data_rows(section("### 3.1 速查表", "### 3.2"))
check("playbook quick-reference rows", len(guide_playbooks) == 22, len(guide_playbooks))
priority_skills = data_rows(section("### 4.2 先掌握这 15 个", "### 4.3"))
check("priority skill rows", len(priority_skills) == 15, len(priority_skills))

core = data_rows(section("### 5.1 Core", "### 5.2 Architecture"))
architecture = data_rows(section("### 5.2 Architecture", "### 5.3 Verification"))
verification = data_rows(section("### 5.3 Verification", "### 5.4 Delegation"))
delegation = data_rows(section("### 5.4 Delegation", "### 5.5"))
check(
    "principle rows by group (10 + 6 + 5 + 3, where the last table holds 2 delegation and 1 meta)",
    [len(core), len(architecture), len(verification), len(delegation)] == [10, 6, 5, 3],
    [len(core), len(architecture), len(verification), len(delegation)],
)

source_rules = re.findall(
    r"^(\d+)\. ", (PKG / "skills/unslop/SKILL.md").read_text(encoding="utf-8"), re.M
)
guide_rules = re.findall(
    r"^\|\s*(?:空话、修辞与 AI 词库|句子清晰与力度|格式与版式|语气|冗词、模糊与收尾)?\s*\|\s*(\d+)\s*\|",
    section("### 6.1 unslop", "### 6.2"),
    re.M,
)
check(
    "unslop stable rule id set matches source",
    len(set(guide_rules)) == 28
    and len(guide_rules) == 28
    and set(guide_rules) == set(source_rules),
    f"guide {len(guide_rules)}, source {len(source_rules)}",
)

chapters = re.findall(r"^## [一二三四五六七八九十]+、", text, re.M)
check("numbered chapters", len(chapters) == 12, len(chapters))

bad_punctuation = {
    "em dash": "\u2014",
    "en dash": "\u2013",
    "arrow": "\u2192",
    "curly open quote": "\u201c",
    "curly close quote": "\u201d",
    "ellipsis": "\u2026",
}
found = [label for label, char in bad_punctuation.items() if char in text]
check("retired typography absent", not found, found or "none")
check("no unfinished part markers", not re.search(r"<!--\s*PART-\d+\s*-->", text), "none")

lines = text.splitlines()
table_count = 0
bad_tables = []
index = 0
while index < len(lines):
    if not lines[index].startswith("|"):
        index += 1
        continue
    table_count += 1
    start = index + 1
    counts = []
    while index < len(lines) and lines[index].startswith("|"):
        counts.append(lines[index].count("|"))
        index += 1
    if len(set(counts)) != 1:
        bad_tables.append((start, counts))
check("tables exist", table_count == 22, table_count)
check("table column counts consistent", not bad_tables, bad_tables or "all consistent")
check("code fences balanced", sum(line.startswith("```") for line in lines) % 2 == 0, sum(line.startswith("```") for line in lines))
print(f"guide size: {len(lines)} lines, {len(text)} characters")

passed = sum(checks)
print(f"RESULT: {'PASS' if all(checks) else 'FAIL'} ({passed}/{len(checks)} checks)")
sys.exit(0 if all(checks) else 1)
