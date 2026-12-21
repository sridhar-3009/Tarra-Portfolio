#!/usr/bin/env python3
"""Add (or refresh) a paper implementation page from GitHub.

    python3 scripts/add_paper.py 01-Foundations/003-Minsky-Papert-1969
    python3 scripts/add_paper.py --all     # every paper folder currently on GitHub

Downloads the folder's README.md from
https://github.com/sridhar-3009/Research-Papers-Implementation (branch main),
fixes its links for the site and writes src/papers/<folder-name>.md. Then it
rewrites src/papers/papers.json, which the /papers overview and every paper
page read: one entry per paper on the site, plus the stage names, stage
intros and the paper total from the repo's top-level README.

The README text is kept as written. The only changes are:
  - the first line ("# 004. Authors (Year): idea") is taken out and used for
    the page title (it's shown as the page heading instead),
  - images ../../images/x.png point at raw.githubusercontent.com,
  - links to other paper folders point at their page here, or GitHub,
  - the link to the notebook (and any other repo file) points at GitHub.
Each run also re-converts the papers already on the site, so their links to
the new paper switch from GitHub to its page here.

Uses only the Python standard library.
"""

import json
import os
import re
import sys
import urllib.parse
import urllib.request

REPO = "sridhar-3009/Research-Papers-Implementation"
BRANCH = "main"
RAW = f"https://raw.githubusercontent.com/{REPO}/{BRANCH}"
BLOB = f"https://github.com/{REPO}/blob/{BRANCH}"
TREE = f"https://github.com/{REPO}/tree/{BRANCH}"
API = f"https://api.github.com/repos/{REPO}"

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAPERS_DIR = os.path.join(ROOT, "src", "papers")
INDEX_FILE = os.path.join(PAPERS_DIR, "papers.json")

FOLDER_RE = re.compile(r"^(\d{2})-[^/]+/(\d{3})-[^/]+$")


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "add_paper.py"})
    token = os.environ.get("GITHUB_TOKEN")
    if token and url.startswith("https://api.github.com"):
        req.add_header("Authorization", f"Bearer {token}")
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8")


def repo_files():
    tree = json.loads(fetch(f"{API}/git/trees/{BRANCH}?recursive=1"))
    return [t["path"] for t in tree["tree"] if t["type"] == "blob"]


def paper_folders(files):
    return sorted({os.path.dirname(p) for p in files if FOLDER_RE.match(os.path.dirname(p))})


def slug_for(folder):
    return folder.split("/")[-1].lower()


def site_page(folder):
    return f"/papers/{slug_for(folder)}"


# ── Stage info from the top-level README ───────────────────────────────────

def parse_root_readme(text):
    """Stages ("### Stage 1: Foundations" + the line after) and the total."""
    stages = []
    lines = text.splitlines()
    for i, line in enumerate(lines):
        m = re.match(r"^#{2,4}\s*Stage\s+(\d+)\s*:\s*(.+?)\s*$", line)
        if not m:
            continue
        intro = ""
        for nxt in lines[i + 1:]:
            if nxt.strip().startswith(("|", "#")):
                break
            if nxt.strip():
                intro = nxt.strip()
                break
        stages.append({"number": int(m.group(1)), "name": m.group(2), "intro": intro})
    total = None
    m = re.search(r"\b\d+\s+of\s+(\d+)\b", text) or re.search(r"\b(\d+)\s+AI research papers\b", text)
    if m:
        total = int(m.group(1))
    return stages, total


# ── README conversion ──────────────────────────────────────────────────────

def split_code(text):
    """Yield (is_code, chunk) so fenced code blocks are never touched."""
    parts = re.split(r"(^```.*?^```[ \t]*$)", text, flags=re.S | re.M)
    for i, part in enumerate(parts):
        yield i % 2 == 1, part


def fix_links(chunk, folder, on_site):
    def target(url):
        if re.match(r"^[a-z]+:|^#|^/", url):
            return url
        path, _, frag = url.partition("#")
        frag = f"#{frag}" if frag else ""
        full = os.path.normpath(os.path.join(folder, urllib.parse.unquote(path))).replace("\\", "/")
        if full.startswith("images/"):
            return f"{RAW}/{full}"
        if full.endswith("/README.md"):
            full = os.path.dirname(full)
        if FOLDER_RE.match(full.rstrip("/")):
            full = full.rstrip("/")
            return (site_page(full) if full in on_site else f"{TREE}/{full}") + frag
        return f"{BLOB}/{full}{frag}"

    # ![alt](url) and [text](url), keeping an optional "title"
    return re.sub(
        r"(!?\[[^\]]*\]\()\s*<?([^)\s>]+)>?((?:\s+\"[^\"]*\")?\))",
        lambda m: m.group(1) + target(m.group(2)) + m.group(3),
        chunk,
    )


def convert(folder, readme, files, on_site):
    lines = readme.splitlines()
    first = lines[0].lstrip("# ").strip()
    m = re.match(r"^(\d{3})\.\s*(.+?)\s*\((\d{4})\)\s*:\s*(.+)$", first)
    if not m:
        sys.exit(f"{folder}: first line doesn't look like '# 004. Authors (Year): idea'\n  got: {lines[0]}")
    number, authors, year, idea = m.groups()

    # "**Paper:** ... [doi link](url)", or "**Book:** ..." when the source is a book
    pm = re.search(r"^\*\*(Paper|Book):\*\*.*?\]\((https?://[^)\s]+)\)", readme, flags=re.M)
    if not pm:
        print(f"  note: no link found on a **Paper:** or **Book:** line in {folder}")
    notebooks = sorted(p for p in files if os.path.dirname(p) == folder and p.endswith(".ipynb"))

    body = "\n".join(lines[1:]).lstrip("\n")
    body = "".join(chunk if is_code else fix_links(chunk, folder, on_site) for is_code, chunk in split_code(body))

    meta = {
        "slug": slug_for(folder),
        "number": number,
        "authors": authors,
        "year": int(year),
        "idea": idea,
        "title": first,
        "stage": int(folder.split("-", 1)[0]),
        "folder": folder,
        "paperUrl": pm.group(2) if pm else "",
        "paperKind": pm.group(1).lower() if pm else "paper",
        "notebookUrl": f"{BLOB}/{notebooks[0]}" if notebooks else "",
        "sourceUrl": f"{TREE}/{folder}",
    }
    return meta, body.rstrip() + "\n"


def main():
    args = sys.argv[1:]
    if not args:
        sys.exit(__doc__)
    files = repo_files()
    on_github = paper_folders(files)

    if args == ["--all"]:
        wanted = on_github
    else:
        wanted = []
        for a in args:
            a = a.strip("/")
            if a not in on_github:
                sys.exit(f"{a} isn't on GitHub ({REPO}, {BRANCH}). Push it first, then run this again.")
            wanted.append(a)

    os.makedirs(PAPERS_DIR, exist_ok=True)
    have = {f[:-3] for f in os.listdir(PAPERS_DIR) if f.endswith(".md")}
    on_site = sorted({f for f in on_github if slug_for(f) in have} | set(wanted))

    papers = []
    for folder in on_site:
        meta, body = convert(folder, fetch(f"{RAW}/{urllib.parse.quote(folder)}/README.md"), files, on_site)
        with open(os.path.join(PAPERS_DIR, f"{meta['slug']}.md"), "w", encoding="utf-8") as f:
            f.write(body)
        papers.append(meta)
        print(f"wrote src/papers/{meta['slug']}.md")

    stages, total = parse_root_readme(fetch(f"{RAW}/README.md"))
    index = {
        "_note": "Generated by scripts/add_paper.py. Do not edit by hand.",
        "repo": f"https://github.com/{REPO}",
        "total": total,
        "stages": stages,
        "papers": sorted(papers, key=lambda p: p["number"]),
    }
    with open(INDEX_FILE, "w", encoding="utf-8") as f:
        json.dump(index, f, ensure_ascii=False, indent=2)
        f.write("\n")
    print(f"updated src/papers/papers.json ({len(papers)} papers, {len(stages)} stages, total {total})")


if __name__ == "__main__":
    main()
