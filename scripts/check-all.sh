#!/bin/sh
# Usage: sh scripts/check-all.sh [en|ja|both] [track ...]
# Plays every lesson of every Live Learning track in headless Chrome (English, Japanese or both)
# and fails if any lesson is not "ok" or a track reports no lessons at all.
# CHROME can point at the browser; on Linux CI it is usually google-chrome.
# "clipped text" (a label wider than its box, usually in Japanese) is printed as a warning;
# STRICT_CLIP=1 makes it fail the run too (fonts differ between machines, so CI only warns).
cd "$(dirname "$0")/.." || exit 1
ROOT="$(pwd -W 2>/dev/null || pwd)"
ROOT="${ROOT#/}"
if [ -z "$CHROME" ]; then
  for c in "/c/Program Files/Google/Chrome/Application/chrome.exe" google-chrome google-chrome-stable chromium chromium-browser; do
    if command -v "$c" >/dev/null 2>&1 || [ -x "$c" ]; then CHROME="$c"; break; fi
  done
fi
LANGS="${1:-both}"; [ $# -gt 0 ] && shift
[ "$LANGS" = both ] && LANGS="en ja"
TRACKS="$*"
[ -z "$TRACKS" ] && TRACKS=$(cd courses/live-learning && for d in */index.html; do [ "${d%/index.html}" != assets ] && echo "${d%/index.html}"; done)

fail=0; total=0; clips=0
LOG=$(mktemp 2>/dev/null || echo "./.check-all.$$.log")
for lang in $LANGS; do
  for t in $TRACKS; do
    # Browser console goes to $LOG: an uncaught error means a lesson file failed to load, and its
    # lessons would silently be missing from the self-check, so it fails the track too.
    out=$("$CHROME" --headless=new --disable-gpu --no-sandbox --virtual-time-budget=60000 --dump-dom \
      --enable-logging=stderr --v=0 \
      "file:///$ROOT/courses/live-learning/$t/index.html?llcheck&lang=$lang" 2>"$LOG" \
      | sed -n '/LLCHECK-BEGIN/,/LLCHECK-END/p' | sed 's/&lt;/</g; s/&gt;/>/g; s/&amp;/\&/g')
    ok=$(echo "$out" | grep -c '^ok')
    bad=$(echo "$out" | grep -v '^ok' | grep -v 'LLCHECK' | grep -v '^\s*$')
    clip=""
    if [ "$STRICT_CLIP" != 1 ]; then
      # a warn line whose only issue is clipped text counts as ok, but is still printed
      clip=$(echo "$bad" | grep '^warn ' | grep '<<clipped text: [^;]*>>$')
      bad=$(echo "$bad" | grep -v '<<clipped text: [^;]*>>$' | grep -v '^\s*$')
      ok=$((ok + $(echo "$clip" | grep -c '^warn')))
      clips=$((clips + $(echo "$clip" | grep -c '^warn')))
    fi
    err=$(grep 'CONSOLE' "$LOG" | grep 'Uncaught' | sed 's/.*"\(Uncaught[^"]*\)", source: \(.*\)/\1 (\2)/' | sort -u)
    [ -n "$err" ] && bad=$(printf '%s\n%s' "$bad" "$err" | grep -v '^\s*$')
    total=$((total + ok))
    if [ "$ok" -eq 0 ] || [ -n "$bad" ]; then
      fail=1; echo "FAIL $lang $t ok=$ok"; [ -n "$bad" ] && echo "$bad" | sed 's/^/     /'
    else
      echo "ok   $lang $t $ok lessons"
    fi
    [ -n "$clip" ] && echo "$clip" | sed 's/^/     /'
  done
done
rm -f "$LOG"
echo "lesson runs ok: $total (clipped-text warnings: $clips)"
exit $fail
