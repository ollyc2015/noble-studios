# Noble Studios

A standalone static rebuild of Noble Studios, recovered from the Wayback Machine snapshot supplied on 7 December 2026. 

## Run locally

Requires Node.js 20 or newer. There are no dependencies to install.

```sh
npm run dev
```

Open http://localhost:4173. To check and build:

```sh
npm run check
npm run build
npm run preview
```

## Deploy to Vercel

1. Put this folder in its own Git repository and push it to GitHub.
2. Import that repository into Vercel as a new project.
3. Framework preset: **Other**. Build command: `npm run build`. Output directory: `dist`.
4. Deploy and review the preview URL. No environment variables are needed.
5. Add `noblestudios.co.uk` and `www.noblestudios.co.uk` in Vercel's Domains settings and apply the DNS records Vercel provides. Choose the preferred domain and redirect the other to it. Preserve the domain's email MX and related TXT records so `hello@noblestudios.co.uk` continues to work.

The included `vercel.json` supplies build settings and security headers. Nothing has been deployed by this rebuild.

## Editing

The finished source lives in `public/`: HTML pages, `styles.css`, `main.js`, and local `assets/`. Edit these directly; `npm run build` copies them to `dist/`. The scripts use only Node's standard library. The development server is for local previews, not production hosting.

Pages: home, showcase, gallery, Brew Tea Co. case study, Stance case study, and privacy. Every contact call to action uses `mailto:hello@noblestudios.co.uk`. Gallery images open in a native modal with Escape-to-close and focus restoration. Navigation remains available without JavaScript; the collapsible mobile menu and gallery enlargement use a small local script.

## Recovery and design

Source snapshot: https://web.archive.org/web/20250220234708/https://noblestudios.co.uk/

Original logo, photographs and case-study text were recovered from archived Noble Studios pages. The new layout retains the original sage/grey palette and photography-led approach, with revised typography, responsive layouts, clear navigation and rewritten case-study copy based on the archive. This is an updated reconstruction, not a pixel-for-pixel restore.

The original home page linked Brew Tea Co. and Stance to a demo domain; those links now lead to local case studies. No old PHP, WordPress plugins, tracking scripts or third-party embeds are carried over. Images are served locally. The original homepage showreel and full historical gallery have not been restored; the gallery contains four recovered photographs. The passionfruit martini photograph and additional case-study imagery were not recoverable from the attempted archive URLs. `recovery-manifest.json` records the original URLs. No replacement stock or AI-generated client work is used.

Before launch, the owner should review the copy, image selection and rights, confirm the Instagram handle, and finalise the privacy page with the selected hosting provider and actual email data handling. The original phone number has been omitted in favour of the requested email contact. Search metadata and the sitemap assume the final domain is `noblestudios.co.uk`; change these if the domain differs.

The site itself sets no cookies, has no analytics and uses no browser storage. Vercel can process request logs as the hosting provider. A static build removes the WordPress/PHP runtime attack surface; domain, repository and hosting accounts still need to be maintained securely.

## Featured Christmas film

The landing page features the owner-supplied `filmic_1080x1080_v1.mp4`, encoded as a 1080×1080 H.264 MP4 with CRF 24, AAC 128 kbps audio and fast-start metadata. The portrait export was not included. The original supplied files remain in Downloads; only the web version and poster are committed. Native video controls provide pause, playback and sound. The film starts muted when visible unless reduced motion or browser data saving is enabled. If autoplay is blocked, the poster and play controls remain available. No external video embed or tracking is used.

### Festive soundtrack

The soundtrack uses the owner-supplied recording `Fairmile Road 2.m4a`. Its opening silence and recorded restart were excluded. A 15.6-second passage starting at 30.9 seconds was edited into a 15-second circular loop using a 0.6-second linear tail-to-head crossfade. The current mix uses a gentle 45 Hz high-pass and a 2 dB treble shelf at 3.5 kHz. The previous FFT noise reduction and low-pass were removed after feedback that the audio sounded muffled; some recording noise is retained to preserve musical detail. Loudness targets -20 LUFS / -2 dBTP, encoded as mono AAC 128 kbps. The video stream is copied without re-encoding. This replaces the synthesised cue; the original recording remains in Downloads and is not published separately. Recording quality limits how much detail can be recovered.

The explicit music button unmutes and starts playback after a visitor taps it. Native player controls remain available.
