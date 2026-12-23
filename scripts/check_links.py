"""Check that every local link and asset in the site's HTML pages points at a file that exists.

    python scripts/check_links.py        exits 1 and lists the broken links, if any

External links (http, https, mailto ...) are not fetched: the site must work offline from its own files.
"""
import os
import re
import sys
from urllib.parse import unquote

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKIP_DIRS = {".git", "node_modules", "scripts", "__pycache__", ".github"}
ATTR = re.compile(r'''(?<![-\w])(?:href|src)\s*=\s*["']([^"'<>{}+]*)["']''', re.I)


def local_target(page, ref):
    ref = ref.strip()
    if not ref or ref.startswith(("#", "http:", "https:", "mailto:", "tel:", "data:", "javascript:", "//")):
        return None
    path = unquote(ref.split("#")[0].split("?")[0])
    if not path:
        return None
    base = ROOT if path.startswith("/") else os.path.dirname(page)
    target = os.path.normpath(os.path.join(base, path.lstrip("/")))
    if path.endswith("/") or os.path.isdir(target):
        target = os.path.join(target, "index.html")
    return target


def main():
    broken = []
    pages = 0
    for dirpath, dirs, files in os.walk(ROOT):
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
        for name in files:
            if not name.endswith(".html"):
                continue
            page = os.path.join(dirpath, name)
            pages += 1
            with open(page, encoding="utf-8", errors="replace") as f:
                html = f.read()
            # Ignore links written inside scripts (they are built at run time).
            html = re.sub(r"<script\b[^>]*>.*?</script>", "", html, flags=re.S | re.I)
            for ref in ATTR.findall(html):
                target = local_target(page, ref)
                if target and not os.path.exists(target):
                    broken.append((os.path.relpath(page, ROOT), ref))
    for page, ref in broken:
        print(f"BROKEN {page}: {ref}")
    print(f"{pages} pages checked, {len(broken)} broken links")
    return 1 if broken else 0


if __name__ == "__main__":
    sys.exit(main())
