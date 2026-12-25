#!/bin/sh
# Usage: sh scripts/llcheck.sh <track> [page.html] [en|ja]   e.g.  sh scripts/llcheck.sh llm   or   sh scripts/llcheck.sh llm index.html ja
# (page defaults to index.html, language to en).
# Plays every step of every lesson of a Live Learning track in headless Chrome and prints a report.
cd "$(dirname "$0")/.." || exit 1
ROOT="$(pwd -W 2>/dev/null || pwd)"
CHROME="${CHROME:-/c/Program Files/Google/Chrome/Application/chrome.exe}"
# own profile per run, so several checks can run at the same time
PROF="$(mktemp -d)"; trap 'rm -rf "$PROF"' EXIT
PROFW="$(cygpath -w "$PROF" 2>/dev/null || echo "$PROF")"
"$CHROME" --headless=new --disable-gpu --user-data-dir="$PROFW" --virtual-time-budget=15000 --dump-dom \
  "file:///$ROOT/courses/live-learning/$1/${2:-index.html}?lang=${3:-en}&llcheck" 2>/dev/null \
  | sed -n '/LLCHECK-BEGIN/,/LLCHECK-END/p' | sed 's/.*LLCHECK-BEGIN/LLCHECK-BEGIN/; s/LLCHECK-END.*/LLCHECK-END/' | sed 's/&lt;/</g; s/&gt;/>/g; s/&amp;/\&/g'
