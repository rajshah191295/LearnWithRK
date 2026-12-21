"""Copy the three source sites into this folder again.

Run from anywhere:  python sync.py

- live/      <- C:\\RajLocalWork\\Live Learning              (whole folder)
- aws-aib/   <- C:\\RajLocalWork\\AIB                        (git-tracked files)
- japanese/  <- C:\\RajLocalWork\\Learn JP\\LearnJapaneseWithRaj
               (tracked + new files that .gitignore allows; never book-source/ or tools/)

Each folder is cleared and copied fresh, then the "All courses" link back to
the hub is added to each site's home page again.
"""
import os
import shutil
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC_LIVE = r"C:\RajLocalWork\Live Learning"
SRC_AIB = r"C:\RajLocalWork\AIB"
SRC_JP = r"C:\RajLocalWork\Learn JP\LearnJapaneseWithRaj"

JP_SKIP_PREFIXES = ("book-source/", "tools/", ".claude/")
JP_SKIP_FILES = {".gitignore", ".nojekyll", "package.json"}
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


def reset(folder):
    path = os.path.join(HERE, folder)
    if os.path.isdir(path):
        shutil.rmtree(path)
    os.makedirs(path)
    return path


def patch(path, old, new):
    with open(path, encoding="utf-8") as f:
        text = f.read()
    if new in text:
        return
    if text.count(old) != 1:
        print(f"  ! could not add the hub link to {path}: its header changed; add it by hand")
        return
    with open(path, "w", encoding="utf-8", newline="") as f:
        f.write(text.replace(old, new))


def main():
    # Live Learning: not a git repo, copy everything.
    dst = reset("live")
    shutil.copytree(SRC_LIVE, dst, dirs_exist_ok=True)
    patch(os.path.join(dst, "index.html"),
          '<span class="grow"></span>',
          '<span class="grow"></span>\n    <a href="../" style="margin-right:12px;font-weight:600;'
          'text-decoration:none;color:inherit;opacity:.8">← All courses</a>')

    # AIB: only what the repo tracks.
    dst = reset("aws-aib")
    copy_list(SRC_AIB, [f for f in git_files(SRC_AIB) if f != ".nojekyll"], dst)
    patch(os.path.join(dst, "index.html"),
          '<aside class="rail">\n    <div class="brand">',
          '<aside class="rail">\n    <a href="../" class="muted small" style="display:block;'
          'margin-bottom:8px;text-decoration:none">← All courses</a>\n    <div class="brand">')

    # Learn JP: tracked + new non-ignored files, never the source books.
    dst = reset("japanese")
    files = [f for f in git_files(SRC_JP, include_untracked=True)
             if not f.startswith(JP_SKIP_PREFIXES)
             and f not in JP_SKIP_FILES
             and not f.lower().endswith(NEVER_PUBLISH_EXT)]
    copy_list(SRC_JP, files, dst)
    patch(os.path.join(dst, "index.html"),
          '<a href="about.html">About</a>\n      </nav>',
          '<a href="about.html">About</a>\n        <a href="../">All courses</a>\n      </nav>')

    for folder in ("live", "aws-aib", "japanese"):
        count = sum(len(fs) for _, _, fs in os.walk(os.path.join(HERE, folder)))
        print(f"{folder:9} {count} files")


if __name__ == "__main__":
    sys.exit(main())
