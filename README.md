# Rajitha Lakshan — Digital CV & Creative Portfolio

Next.js (App Router) · TypeScript · Tailwind CSS v4 · Framer Motion · Lucide React

A premium personal portfolio with **Graphic Design** and **Video Creation** galleries, a WhatsApp contact form, and a working CV download. The galleries use public Google Drive folder embeds without credentials, with optional API-powered previews for enhanced image and video playback.

---

## Quick start

```bash
npm install
cp .env.example .env.local     # then fill in your keys (see below)
npm run dev                    # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run typecheck` | TypeScript check |

Requires Node.js 20.9+ (developed on Node 22).

---

## 1. Things you must add yourself

| Item | Where | Notes |
| --- | --- | --- |
| **CV PDF** | `public/cv/Rajitha_Lakshan_Updated_CV.pdf` | The CV was not accessible when this project was generated, so the file is **not included**. Drop it in with exactly this name. Until then, the *Download My CV* button shows a clear "unavailable" message. |
| **Google Drive API key** | `.env.local` | Optional. Public folder embeds are used when no API credentials are configured. |
| **Experience dates & responsibilities** | `src/config/portfolio.ts` → `experience` | Only the role titles/companies from your brief are filled in. Add `period` and `highlights` from your CV; empty fields are simply hidden. Nothing was invented. |
| **Project links** | `src/config/portfolio.ts` → `projects` | Set `repoUrl` / `liveUrl`; buttons appear only when set. |
| **Social links** | `src/config/portfolio.ts` → `socialLinks` | LinkedIn, GitHub, Instagram, Facebook, YouTube — icons appear once `href` is set. |
| **Profile photo** | `public/profile.png` | Displayed in the Hero; a graceful fallback appears if it cannot load. |

All site copy lives in **`src/config/portfolio.ts`** — no component edits needed for content changes.

---

## 2. Google Drive setup

The two folders are already wired in (they are also the defaults in code):

- Graphic Design: `1vwYifMTlwg5Sa9r_r2H_d5XE-dV36fn9`
- Video Creation: `1I47u0OTPAW70yYY1JH6ZQ8H37vgeBk87`

Both galleries can list publicly shared folders without API credentials. Configure one of the options below for Drive API metadata and access to folders that are not public.

### No-key folder previews

Without API credentials, both galleries read actual file entries from their public Google Drive folders. Images and video streams are served through the site's routes; image clicks open the site lightbox and video clicks open the site's player. If a browser cannot play a video stream, the modal can show Drive's embedded player without navigating away.

For the embeds to show contents to visitors, set **General access → Anyone with the link → Viewer** on each folder in Drive. If a folder asks visitors to sign in or shows no files, its owner must update that sharing permission (and verify that the folder contains the expected files). The site cannot change Drive permissions.

### Option A — API key (recommended; folders must be public)

1. Share both folders as **Anyone with the link → Viewer** (Drive → Share).
2. Open [Google Cloud Console](https://console.cloud.google.com/) → create/select a project.
3. **APIs & Services → Library → Google Drive API → Enable.**
4. **APIs & Services → Credentials → Create credentials → API key.**
5. Restrict the key: **API restrictions → Google Drive API only**. (HTTP-referrer restrictions won't work because calls are made from the server.)
6. Put it in `.env.local`:
   ```
   GOOGLE_DRIVE_API_KEY=your_key_here
   ```

### Option B — Service account (folders can stay private)

1. Cloud Console → **IAM & Admin → Service Accounts → Create**, then **Keys → Add key → JSON**.
2. Enable the Drive API for the project (step 3 above).
3. **Share both Drive folders with the service account's email** (Viewer).
4. In `.env.local` set:
   ```
   GOOGLE_SERVICE_ACCOUNT_EMAIL=name@project.iam.gserviceaccount.com
   GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
   ```
   (Keep the `\n` escapes on one line.) When these are set they take precedence over the API key.

### How the integration works

- `GET /api/portfolio/graphics` and `GET /api/portfolio/videos` list their folders **independently** (images only / videos only), return names and IDs, and support `?pageToken=&pageSize=` pagination. With no API credentials, both routes parse their respective public embedded folder listings; API mode adds Drive metadata and natural ordering.
- Metadata is cached in memory for 5 minutes plus CDN `Cache-Control`.
- **Thumbnails never expire on you:** `/api/portfolio/thumb/[id]` streams public thumbnails from your own origin or, in API mode, fetches fresh metadata first.
- `/api/portfolio/file/[id]` streams full images and videos from your own origin with HTTP Range support. Without credentials, delivery is limited to files found in the public folders; API mode validates files against both configured folders.
- Videos use the custom HTML5 player when the browser supports the streamed file. If direct streaming fails, the modal uses Drive's `/preview` iframe in place and provides an optional Drive link; it never claims native playback is available when it isn't.
- Errors map to clear UI states: not configured, folder not found, permission denied, quota exceeded, network error — each with *Try again* and *Open folder in Drive*.
- Only **direct children** of each folder are listed (sub-folders aren't traversed).
- Keep API keys out of the repo: `.env*` files are git-ignored; only `.env.example` is committed.

---

## 3. Contact form

The form validates all four fields in the browser, then opens WhatsApp using `https://wa.me/94750979908` with the visitor's name, email, subject and message URL-encoded into the chat text. WhatsApp may open in the mobile app or WhatsApp Web on desktop. Visitors must press **Send** in WhatsApp; the portfolio does not claim that a message was sent.

The Contact section also links directly to **+94 75 097 9908**. No email provider, API route or email credentials are required for contact form submissions.

---

## 4. Deploy to Vercel

1. Push this project to a GitHub repository (`.env*` is git-ignored).
2. On [vercel.com](https://vercel.com) → **Add New → Project** → import the repo (framework: Next.js is auto-detected).
3. Add the environment variables under **Settings → Environment Variables**:
   `GOOGLE_DRIVE_API_KEY`, `GOOGLE_DRIVE_GRAPHIC_FOLDER_ID`, `GOOGLE_DRIVE_VIDEO_FOLDER_ID`, and `NEXT_PUBLIC_SITE_URL=https://rajitha.blog` (or your Vercel URL).
4. **Deploy.** To use your domain, add `rajitha.blog` under **Settings → Domains** and follow the DNS instructions.

Or with the CLI: `npm i -g vercel && vercel --prod`.

> Note: Vercel serverless functions have response-size/duration limits, so very large videos may stream better through Drive's preview fallback — which the player does automatically on failure.

---

## Project structure

```
src/
  app/
    api/
      portfolio/
        graphics/route.ts    videos/route.ts
        thumb/[id]/route.ts  file/[id]/route.ts
    layout.tsx  page.tsx  globals.css
  components/   Navbar Hero About Experience Skills CreativeWorks
                GraphicGallery ImageLightbox VideoGallery VideoPlayer
                Projects Education Contact Footer (+ small helpers)
  config/portfolio.ts        ← all editable content
  lib/          google-drive.ts  useDriveList.ts  useModal.ts  utils.ts
  types/portfolio.ts
public/
  cv/   images/
```

## Accessibility & UX

Keyboard-navigable menus, tabs, galleries and modals (focus is trapped inside modals and restored on close; `Esc` closes; background scroll is locked), reduced-motion support, visible focus rings, `aria-live` form feedback.

Lightbox keys: `←` `→` navigate · `+` `−` `0` zoom · `Esc` close.
Video keys: `Space` play/pause · `←` `→` seek 5 s · `Shift+←/→` previous/next · `F` fullscreen · `M` mute · `Esc` close.
