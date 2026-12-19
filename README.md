# Rebecca Osakwuni · Medical Virtual Assistant Portfolio

A static site (HTML, CSS and JavaScript only). It runs on GitHub Pages as-is.

## Folder structure

```
index.html                  ← the whole page
css/style.css               ← all styling (palette + fonts at the top)
js/main.js                  ← menu, reveals, carousel, lightbox, video
assets/
  Rebecca_Osakwuni_Resume.pdf   ← "Download CV" button
  img/                      ← work screenshots + certificates (WebP)
  icons/                    ← tool logos (SVG)
```

## 1. Rebecca's photo

Rebecca's photo is already in place at **`assets/img/rebecca.jpg`**. To swap it later, replace that file with a new portrait using the same name.

## 2. Publish on GitHub Pages

1. Sign in at github.com and click **New repository**.
   - Name it `rebeccaosakwuni.github.io` if Rebecca's username is `rebeccaosakwuni`. The site will then live at `https://rebeccaosakwuni.github.io`.
   - Any other name also works, for example `portfolio`, giving `https://USERNAME.github.io/portfolio`.
   - Make it **Public**.
2. In the new repo, click **Add file → Upload files**. Drag in **everything inside this folder**: `index.html`, `README.md`, and the `css`, `js` and `assets` folders. Skip the `.claude` folder if you see one; it's only for local previewing. Click **Commit changes**.
3. Go to **Settings → Pages**. Under *Build and deployment*, set **Source: Deploy from a branch**, **Branch: `main`**, folder **`/ (root)`**, then **Save**.
4. Wait 1–2 minutes and refresh the Pages screen. The live link appears at the top.

To update the site later, upload the changed file to the repo again. Pages redeploys automatically.

## Notes

- The walkthrough video plays from Google Drive. Keep that Drive file shared as **"Anyone with the link"** or the player won't load.
- Colours: Signature red `#D40418` (from Rebecca's suit; deep red `#9E0312` for hovers), Cream `#FAF6F0`, Antique gold `#A8844C` (light gold `#F2D9A6` on red backgrounds), Ink `#241C1C`, Blush `#F0E3DA`.
- Fonts: Playfair Display, Montserrat and Mrs Saint Delafield, loaded from Google Fonts.
- All patient, provider and payer names in the screenshots are fictional training data, and the site says so.
