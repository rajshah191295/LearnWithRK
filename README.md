# Learn with RK

One free study website that brings together three learning sites:

| Folder | Site | What it is |
|---|---|---|
| `live/` | Live Learning | 24 tracks of animated lessons synced with real code (programming, AI, cloud, DevOps, security) |
| `aws-aib/` | AI Business Strategist Prep | AWS AIB-C01 exam prep: lessons, quizzes, 5 practice exams, flashcards |
| `japanese/` | Learn Japanese with Raj | JLPT N5–N1 study pages in English, Hindi and Gujarati |

`index.html` at the root is the home page that links to all three. The site is plain HTML, CSS and JavaScript: no build step, no server.

## Publish on GitHub Pages (free)

1. Create a new **public** repository on GitHub, for example `LearnWithRK`. Do not add a README.
2. In this folder, run:
   ```bash
   git init
   git add .
   git commit -m "Learn with RK site"
   git branch -M main
   git remote add origin https://github.com/<your-user>/LearnWithRK.git
   git push -u origin main
   ```
3. On GitHub, open the repository, then **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to *Deploy from a branch*, **Branch** to `main` and the folder to `/ (root)`, then click **Save**.
5. After a minute or two, the site is live at `https://<your-user>.github.io/LearnWithRK/`.

GitHub Pages is free for public repositories on a free account.

## Run it locally

```bash
python -m http.server 8000
```

Then open http://localhost:8000/.

## Updating content

The three sites were copied from their working folders:

- `live/` ← `C:\RajLocalWork\Live Learning`
- `aws-aib/` ← `C:\RajLocalWork\AIB`
- `japanese/` ← `C:\RajLocalWork\Learn JP\LearnJapaneseWithRaj` (without `book-source/` and `tools/`)

After you change a source site, refresh all three folders, then commit and push:

```bash
python sync.py
git add -A
git commit -m "Update content"
git push
```

`sync.py` clears each folder, copies the source again and re-adds the "All courses" link. For the Japanese site, it never copies `book-source/` (the scanned books and audio, which must not be published), `tools/`, or any PDF, MP3 or wheel file.

## Notes

- Each site saves progress in the visitor's browser (`localStorage`). Nothing is sent to a server.
- The Japanese site keeps its simple sign-in page. It only deters casual visitors and is not real security.
