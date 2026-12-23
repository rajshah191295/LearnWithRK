"""Copy the three source sites into courses/ again, then rebuild the site.

    python scripts/sync.py            copy AWS + JLPT sources, then run build.py
                                      (Live Learning is now edited here, in LearnWithRK, and is
                                       only copied from its old folder with --only live-learning)
    python scripts/sync.py --no-build copy only
    python scripts/sync.py --only japanese-jlpt   copy one course (any of the three names)

- courses/live-learning/      <- C:\\RajLocalWork\\Live Learning   (whole folder)
- courses/aws-ai-strategist/  <- C:\\RajLocalWork\\AIB             (git-tracked files; never PDF/audio)
- courses/japanese-jlpt/      <- C:\\RajLocalWork\\Learn JP\\LearnJapaneseWithRaj
                                 (tracked + new files that .gitignore allows;
                                  never book-source/, tools/ or audio/PDF files)

Each folder is emptied and copied fresh. Then the source-level fixes below are
applied, and build.py adds the RK Innovation header, theme and translations.
"""
import os
import re
import shutil
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
COURSES = os.path.join(ROOT, "courses")
SRC_LIVE = r"C:\RajLocalWork\Live Learning"
SRC_AIB = r"C:\RajLocalWork\AIB"
SRC_JP = r"C:\RajLocalWork\Learn JP\LearnJapaneseWithRaj"

JP_SKIP_PREFIXES = ("book-source/", "tools/", ".claude/")
JP_SKIP_FILES = {".gitignore", ".nojekyll", "package.json", "README.md"}
NEVER_PUBLISH_EXT = (".pdf", ".mp3", ".wav", ".m4a", ".whl", ".py")


def git_files(repo, include_untracked=False):
    args = ["git", "-C", repo, "ls-files", "--cached"]
    if include_untracked:
        args += ["--others", "--exclude-standard"]
    out = subprocess.run(args, capture_output=True, text=True, encoding="utf-8", check=True).stdout
    return [line for line in out.splitlines() if line]


def copy_list(src_root, files, dst_root):
    for rel in files:
        src = os.path.join(src_root, rel)
        if not os.path.isfile(src):
            continue
        dst = os.path.join(dst_root, rel)
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        shutil.copy2(src, dst)


def reset(name):
    path = os.path.join(COURSES, name)
    os.makedirs(path, exist_ok=True)
    # Empty the folder but keep it, so an open Explorer window or terminal does not block us.
    for entry in os.scandir(path):
        if entry.is_dir(follow_symlinks=False):
            shutil.rmtree(entry.path)
        else:
            os.remove(entry.path)
    return path


def read(path):
    with open(path, encoding="utf-8") as f:
        return f.read()


def write(path, text):
    with open(path, "w", encoding="utf-8", newline="") as f:
        f.write(text)


# ---------------------------------------------------------------- AWS course
def aib_split_app(dst):
    """Move the app's inline <script> into app.js, so it can have a Japanese copy."""
    path = os.path.join(dst, "index.html")
    html = read(path)
    m = re.search(r'<script>\s*(\(function\(\)\{\s*"use strict";.*?\}\)\(\);)\s*</script>', html, re.S)
    if not m:
        print("  ! AWS course: could not find the inline app script; it stays inline (no Japanese UI)")
        return
    write(os.path.join(dst, "app.js"), m.group(1) + "\n")
    write(path, html[:m.start()] + '<script src="app.js"></script>' + html[m.end():])


# ---------------------------------------------------------------- Japanese course
AUTH_TAG = re.compile(r'[ \t]*<script src="[./]*assets/js/auth\.js"></script>[ \t]*\r?\n?')
LOGOUT_BLOCK = re.compile(
    r'\n[ \t]*if \(CURRENT_SCRIPT_SRC\) \{\n[ \t]*const logoutBtn.*?controls\.appendChild\(logoutBtn\);\n[ \t]*\}\n',
    re.S)
LOGIN_REDIRECT = """<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Learn Japanese with Raj</title>
  <meta http-equiv="refresh" content="0; url=index.html">
</head>
<body><p><a href="index.html">Go to Learn Japanese with Raj</a></p></body>
</html>
"""


def jp_remove_login(jp):
    """The site is open to everyone: drop the Japanese course's sign-in gate."""
    pages = 0
    for dirpath, _, files in os.walk(jp):
        for name in files:
            if name.endswith(".html"):
                path = os.path.join(dirpath, name)
                text = read(path)
                new = AUTH_TAG.sub("", text)
                if new != text:
                    pages += 1
                    write(path, new)
    main_js = os.path.join(jp, "assets", "js", "main.js")
    new, n = LOGOUT_BLOCK.subn("\n", read(main_js))
    if n != 1:
        print("  ! could not remove the Log out button from main.js: its code changed; remove it by hand")
    write(main_js, new)
    for rel in ("assets/js/auth.js", "assets/js/login.js", "assets/css/login.css"):
        p = os.path.join(jp, rel)
        if os.path.exists(p):
            os.remove(p)
    write(os.path.join(jp, "login.html"), LOGIN_REDIRECT)
    print(f"  removed the sign-in gate from {pages} JLPT pages")


def sync_jp():
    dst = reset("japanese-jlpt")
    files = [f for f in git_files(SRC_JP, include_untracked=True)
             if not f.startswith(JP_SKIP_PREFIXES)
             and f not in JP_SKIP_FILES
             and not f.lower().endswith(NEVER_PUBLISH_EXT)]
    copy_list(SRC_JP, files, dst)
    jp_remove_login(dst)


def main():
    names = ("live-learning", "aws-ai-strategist", "japanese-jlpt")
    only = sys.argv[sys.argv.index("--only") + 1] if "--only" in sys.argv else None
    if only and only not in names:
        sys.exit(f"--only must be one of: {', '.join(names)}")
    wanted = (only,) if only else ("aws-ai-strategist", "japanese-jlpt")

    if "live-learning" in wanted:
        dst = reset("live-learning")
        shutil.copytree(SRC_LIVE, dst, dirs_exist_ok=True)

    if "aws-ai-strategist" in wanted:
        dst = reset("aws-ai-strategist")
        copy_list(SRC_AIB, [f for f in git_files(SRC_AIB)
                            if f not in (".nojekyll", "README.md")
                            and not f.lower().endswith(NEVER_PUBLISH_EXT)], dst)
        aib_split_app(dst)

    if "japanese-jlpt" in wanted:
        sync_jp()

    for name in wanted:
        count = sum(len(fs) for _, _, fs in os.walk(os.path.join(COURSES, name)))
        print(f"  {name:18} {count} files")

    if "--no-build" not in sys.argv:
        subprocess.run([sys.executable, os.path.join(ROOT, "scripts", "build.py")], check=True)


if __name__ == "__main__":
    main()
