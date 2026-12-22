#!/bin/sh
# Usage: sh scripts/llcheck.sh <track> [page.html]   e.g.  sh scripts/llcheck.sh llm   (page defaults to index.html)
# Plays every step of every lesson of a Live Learning track in headless Chrome and prints a report.
cd "$(dirname "$0")/.." || exit 1
ROOT="$(pwd -W 2>/dev/null || pwd)"
CHROME="${CHROME:-/c/Program Files/Google/Chrome/Application/chrome.exe}"
"$CHROME" --headless=new --disable-gpu --virtual-time-budget=15000 --dump-dom \
  "file:///$ROOT/courses/live-learning/$1/${2:-index.html}?llcheck" 2>/dev/null \
  | sed -n '/LLCHECK-BEGIN/,/LLCHECK-END/p' | sed 's/.*LLCHECK-BEGIN/LLCHECK-BEGIN/; s/LLCHECK-END.*/LLCHECK-END/' | sed 's/&lt;/</g; s/&gt;/>/g; s/&amp;/\&/g'
