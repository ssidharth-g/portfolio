# Sidharth — portfolio

A quiet, single-page portfolio for Sidharth, a 3D Generalist and Motion
Designer. It is built as an interview showcase: a calm landing screen,
Recent projects in three groups (Posters, Motion, 3D), a lightbox for each
piece, and one contact area with email, phone, social links and a CV download.

The site builds to plain static files. There is no server, database or runtime
dependency.

## Quick start

```sh
bun install
bun run dev        # http://localhost:3000
bun run build      # type-checks, then writes static files to dist/
bun run preview    # serves dist/ locally at http://localhost:4173
```

`npm install` / `npm run ...` also work; `bun.lock` is included.

## Where things live

```text
public/
  work/
    motion/        videos (.mp4) and their poster frames (.webp)
    posters/       poster images (real work: .png)
    3d/            reel videos (.mp4) and their poster stills (.webp)
  cv/              CV file used by the Download CV buttons
  portrait/        hero portrait (2:3 WebP)
  favicon.svg
src/
  data/portfolio.ts   ← ALL copy and ALL project data
  components/         Header, Hero, Work, PieceCard, Lightbox, Contact, Footer, Icons
  lib/                asset() URL helper and the scroll-reveal hook
  assets/fonts/       Gilroy + Inter (local .woff2) and the Inter licence
  App.tsx, main.tsx, styles.css
scripts/
  generate_placeholders.py   optional tool that builds the Fuse field study and the CV PDF
  fonts/                     TTFs used only by that tool
index.html            page title, meta description, favicon
```

The three work folders, the portrait folder and the CV folder are the only
places for media. Every path in the data file is relative to `public/` and has
no leading slash, for example `work/motion/my-reel.mp4`.

## Add a new piece

1. **Drop the file in the right folder.**

   - Motion video: `public/work/motion/my-piece.mp4` plus a poster frame,
     `public/work/motion/my-piece-poster.webp`.
   - Poster image: `public/work/posters/my-poster.webp`.
   - 3D reel: `public/work/3d/my-reel.mp4` plus a poster frame,
     `public/work/3d/my-reel-poster.webp`.

   Use `.mp4` (H.264, with AAC stereo audio if the reel has sound) for video,
   and `.webp`, `.jpg` or `.png` for stills. Keep the names lower-case with
   hyphens. Motion reels are portrait 9:16, such as 1080×1920.

2. **Add one object to `projects` in `src/data/portfolio.ts`.**

   Video example:

   ```ts
   {
     id: 'my-piece',
     title: 'Client — Reel Name',
     group: 'motion',
     kind: 'video',
     file: 'work/motion/my-piece.mp4',
     poster: 'work/motion/my-piece-poster.webp',
     hasSound: true,
     aspect: '9 / 16',
     madeFor: 'Brand launch film',
     description: 'What the piece is and what you did on it, in two or three sentences.',
     role: 'Design and animation',
     tools: ['After Effects', 'Cinema 4D'],
     year: '2026',
   },
   ```

   Motion videos default to a `9 / 16` frame, so `aspect` can be left out for
   portrait reels. Use `aspect: '16 / 9'` for a landscape reel; with
   `featured: true` it spans the full row, like the Fuse field study. Add
   `hasSound: true` when the MP4 has an audio track, so the lightbox shows a
   sound control. Motion and 3D use the same fields.

   Image example (poster):

   ```ts
   {
     id: 'my-poster',
     title: 'My Poster — Exhibition',
     group: 'posters',
     kind: 'image',
     file: 'work/posters/my-poster.webp',
     madeFor: 'Exhibition poster',
     description: 'A short note about the brief and the idea.',
     role: 'Design and typography',
     tools: ['Illustrator', 'InDesign'],
     year: '2026',
   },
   ```

   3D reels add `aspect: '9 / 16'` (or `'4 / 5'` for 1080×1440). Add
   `hasSound: true` when the MP4 has an audio track, so the lightbox shows a
   sound control. For example:

   ```ts
   {
     id: 'my-reel',
     title: 'Client — Reel Name',
     group: '3d',
     kind: 'video',
     file: 'work/3d/my-reel.mp4',
     poster: 'work/3d/my-reel-poster.webp',
     hasSound: true,
     aspect: '9 / 16',
     madeFor: 'Client · Campaign launch',
     description: 'One short, neutral line about the piece.',
     role: '3D and animation',
     tools: ['Blender', 'After Effects'],
     year: '2026',
   },
   ```

3. **Run `bun run build`** (or `bun run dev` while editing). The page picks the
   piece up automatically. Section order comes from `groups`; card order, counts
   and lightbox order come from `projects`. No component changes are needed.

### Project fields

| Field | What it does |
| --- | --- |
| `id` | Unique short name. Use the same name as the files. |
| `title` | Shown on the card and in the lightbox. |
| `group` | `'motion'`, `'posters'` or `'3d'`. |
| `kind` | `'video'` (inline muted loop + lightbox player) or `'image'`. |
| `file` | Video or image path, relative to `public/`. |
| `poster` | Required for videos: the still shown before playback. |
| `hasSound` | Optional, for any video. `true` adds a sound control to the lightbox; sound is off by default. |
| `aspect` | Optional card frame ratio: `'16 / 9'`, `'9 / 16'` or `'4 / 5'`. Motion and 3D default to `'9 / 16'`. |
| `madeFor` | The client, brief or purpose. Shown as "Made for". |
| `description` | A short paragraph for the lightbox. |
| `role` | What Sidharth did on the piece. |
| `tools` | Array of tool names, shown joined with commas. |
| `year` | Year string. |
| `featured` | Optional, motion only. `true` makes that piece span the full row. The frame keeps its ratio and is never cropped. |

To remove a piece, delete its object from `projects` and delete its files from
`public/work/...`. If a group ends up with no pieces, its section is hidden.

## Content notes

The Posters, the Motion reels and the 3D reels are all real work. The Motion
group holds six Innopay and innopaybus social reels, plus one named study:
**Fuse field - Motion study** (`sample-motion-04`), in grey and violet, which
spans the full row. Check the titles, descriptions, tools and years in
`src/data/portfolio.ts` and correct anything that is not exact. The CV, email,
phone and social links carry Sidharth's details.

- **CV:** `public/cv/sidharth-cv.pdf` is built by `scripts/generate_placeholders.py`
  from the CV details. Replace the file to use a different CV, or edit
  `build_cv()` in the script and run it. Check the role-to-bullet lines before
  sending it out: they were grouped from the attached CV text.
- **Email, phone and social links:** update `site.contact.email` and
  `site.contact.socials` in `src/data/portfolio.ts` (LinkedIn, ArtStation,
  Instagram, phone).
- **More 3D works link:** the ArtStation link under the 3D grid is
  `groups` → `3D` → `more` in the same file.
- **Name, title, bio:** update the top of `site` in the same file. The
  `<title>` and meta description live in `index.html`.
- **Hero portrait:** `public/portrait/sidharth.webp` is a 2:3 image. Replace
  the file, or change `site.portrait` to point at another image in `public/`.
  The name below it is sized to match the portrait width.
- **Group wording, section copy, button labels:** all in `site` in the same
  file. Components only lay out what the data file provides.

## Motion handoff

For a new Motion reel:

- An `.mp4` file: H.264, 720×1280 at 9:16 (or 720×960 for 4:5), at most
  30 fps, with AAC stereo audio inside the file if the reel has sound. Do not
  add letterbox bars or upscale. Run
  `scripts/optimize_video.sh input.mp4 output.mp4` to make a web-ready copy
  (see below).
- A 9:16 `.webp` poster (540×960), or the MP4 alone so a poster can be
  extracted from it.
- A lower-case, hyphenated file name, for example `innopay-new-reel`.
- The title, client or project, made-for line, role, tools, year, and one or
  two neutral sentences about the piece.
- The display order, and which reel (if any) should span the full row.

Audio and video details can be checked from the files. The card previews stay
muted; sound plays only in the lightbox after a click. On narrow screens, a
short strip above a landscape video holds the Sound and Close controls so they
do not cover the picture.

## How the video pieces behave

- Each motion or 3D video card shows its poster frame and has no video source
  in the page. A file is requested only when a visitor hovers a card, presses
  **Preview**, or opens the lightbox. A hover needs a 160 ms pause first, so a
  quick pointer sweep across the grid loads nothing.
- On a mouse or trackpad, hovering the card plays the muted loop inline. Leaving
  pauses it and rewinds to the start. A preview that scrolls out of view pauses
  and rewinds too. The **Preview** button also toggles playback by click or tap,
  so phone and keyboard visitors get inline playback too.
- Closing the lightbox removes the player, which stops the stream and frees
  the decoder.
- Clicking the card opens the lightbox. The video plays there muted by default,
  with native controls, `loop` and `playsinline`. Reels with `hasSound: true` get
  a small **Sound off / Sound on** button; sound starts only after a click.
  Previous/Next cycle through all pieces; the left and right arrow keys do the
  same (unless the video controls have focus). Escape, the close button, or a
  click outside the panel closes it.
- With `prefers-reduced-motion`, hover does not auto-play, the lightbox does not
  auto-play, the orbit and background parallax stop, and scroll-reveal is
  disabled.
- The Fuse field study is built to loop cleanly: the first and last frame
  match. Check the other reels for a clean loop seam.

## Video files and performance

All reels in `public/work/motion` and `public/work/3d` are web-optimised:

- H.264 High profile, 8-bit 4:2:0, 720 px wide (720×1280 for 9:16, 720×960
  for 4:5), or the source width when it is smaller, at most 30 fps.
  `sample-motion-04` is 1024×576 at 24 fps and is already small.
- CRF 24 (visually clean for motion graphics), AAC stereo at 96 kbps, or no
  audio track when the source is silent.
- `-movflags +faststart`, so the index sits at the start of the file. Video
  starts playing from a GitHub Pages URL before the whole file arrives.
- Each file is about 0.4–3.3 MB. The media folders total about 16 MB, well
  under GitHub's 100 MB per-file limit and the 1 GB site guideline.

To make a web copy of a new reel:

```sh
scripts/optimize_video.sh raw-reel.mp4 public/work/motion/my-piece.mp4
scripts/optimize_video.sh raw-reel-with-loud-audio.mp4 public/work/3d/my-reel.mp4 128
```

The script needs `ffmpeg` and `ffprobe` on PATH. The third argument is the
audio bitrate in kbps (default 96). It never upscales: a source narrower than
720 px keeps its width, and sources with no audio track stay silent.

The page itself is light too:

- Page load requests the hero portrait, then poster frames (WebP, 12–57 KB
  each) and the three poster images. No video byte is fetched at load.
- Only one inline preview plays at a time; it is muted and pauses when the
  pointer leaves or the card scrolls away.
- The fixed background is made of soft gradients, not a blur filter, and has
  no idle animation. Layers move only on scroll or pointer move, on the GPU.
- The header, card buttons and lightbox buttons use solid fills instead of
  backdrop blur, so scrolling does not redraw a blur over video.
- Scroll reveals and the lightbox entrance still use a short blur, then settle
  to no filter.

## Study and CV generator (optional)

`scripts/generate_placeholders.py` builds the Fuse field study and the CV PDF.
It does not touch the posters, the Motion reels or the 3D reels. It is not
needed to run or build the site. To regenerate:

```sh
python3 -m venv .venv && . .venv/bin/activate
pip install pillow numpy reportlab
python3 scripts/generate_placeholders.py                   # Fuse field study + CV, needs ffmpeg on PATH
python3 scripts/generate_placeholders.py sample-motion-04  # Fuse field study only
```

This overwrites `public/work/motion/sample-motion-04.mp4`, its poster and
`public/cv/sidharth-cv.pdf`.

## Design notes

- Palette: black background (`#0b0a0f`), soft near-white type (`#ece9f2`),
  violet accent (`#8b6cf6` / `#b9a3ff`). The Fuse field Motion study uses grey
  and violet on a near-black ground.
- Background: `src/components/Backdrop.tsx` draws fixed grey and violet shapes
  behind the page. The shapes are soft gradients (no blur filter) and stay
  still on their own. Three layers move at different speeds on scroll and
  pointer move (motion parallax), driven by one requestAnimationFrame tick.
  Reduced motion turns the movement off.
- Transitions: reveals and the lightbox rise, scale and sharpen from a blur.
  Piece cards stagger by 85 ms.
- Type: Gilroy for display (weights 300–700, self-hosted `.woff2`) and Inter
  for text (variable 400–700, self-hosted `.woff2`). Gilroy is a commercial
  typeface by Radomir Tinkov; use it with a valid licence. Inter is under the
  SIL Open Font License (`src/assets/fonts/OFL-Inter.txt`).
- Everything is responsive: a 3-column grid for posters, motion and 3D on
  desktop, and a 2-column grid on small screens. The featured Fuse field study
  spans the full row.
- Posters sit in neutral 2:3 frames with the full image visible (no cropping or
  stretching). The lightbox shows the whole poster as well.
- Motion reels sit in portrait 9:16 frames with a quiet mat and hairline, like
  the 3D reels. Hovering or using Preview never crops or zooms the video. The
  Fuse field study sits in a full-width 16:9 frame.
- 3D reels sit in portrait frames (9:16, or 4:5 for 1080×1440) with a quiet mat
  and hairline. They are contained, never cropped, stretched or enlarged, and
  show the poster WebP before playback.
- No analytics, cookies, forms or third-party requests are included.

## Deploy

Run `bun run build`, then upload the `dist/` folder to any free static host
(Netlify Drop, Cloudflare Pages, Vercel, GitHub Pages, and similar). There are
no redirects or server routes to configure.

`vite.config.ts` sets `base: './'`, so the same build works at a domain root
and inside a project subfolder (`https://<user>.github.io/<repo>/`). Every URL
in the built page is relative: scripts, styles, fonts, favicon, portrait, CV,
posters and videos. All media is inside `public/` and is copied to `dist/`
as-is.

### GitHub Pages

The repository includes `.github/workflows/deploy.yml`. It builds the site
with Bun and deploys `dist/` to GitHub Pages on every push to `main`, or when
you run the workflow by hand.

1. Push the project source to the `main` branch of a GitHub repository. Do not
   push `node_modules/`, `dist/`, `qa/` or `freebuff-sites-build/`. All four
   are listed in `.gitignore`; `qa/` holds local screenshots only.
2. In the repository, open **Settings → Pages → Build and deployment** and set
   **Source** to **GitHub Actions**.
3. Wait for the “Deploy to GitHub Pages” workflow to finish. The URL is shown
   in the run and under Settings → Pages: `https://<user>.github.io/<repo>/`.

No manual build is needed; the workflow runs `bun install --frozen-lockfile`
and `bun run build`. The built site, including every video, is about 25 MB in
total, so it fits GitHub Pages limits with plenty of room. The videos are
ordinary files in the repo; they stream from GitHub with range requests. Keep
the first load light by not replacing them with larger masters.

To deploy without Actions, run `bun run build` and push the contents of
`dist/` to a `gh-pages` branch (or a `docs/` folder), then set **Source** to
**Deploy from a branch** and pick that branch and folder. `dist/` holds
`index.html`, `favicon.svg`, `assets/`, `cv/`, `portrait/` and `work/`.
