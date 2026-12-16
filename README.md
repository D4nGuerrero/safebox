# SafeBox

A React + Vite app for managing a personal vault of license plate information and related records, with Dropbox sync (no backend) and IndexedDB local caching.

## Features

- Create and manage categories and entries
- Preview plate-style entries with bundled plate assets
- Sync vault data to a JSON file in Dropbox (App folder), with version-checked writes
- Restore quickly from browser-local IndexedDB cache
- Static-build friendly setup for GitHub Pages

## Stack

- React 19
- TypeScript
- Vite
- React Router
- Zustand
- React Hook Form
- Zod

## Local development

Install dependencies and start the dev server:

```bash
npm install
npm run dev
```

Other useful commands:

```bash
npm run build
npm run preview
npm run lint
```

## Dropbox setup

1. Create an app at https://www.dropbox.com/developers/apps: **Scoped access**, **App folder**.
2. Permissions tab: tick `files.metadata.read`, `files.content.read`, `files.content.write` (plus the default `account_info.read`), then **Submit**.
3. Settings tab > OAuth 2 > Redirect URIs: add `https://dannyg.dev/safebox/` and `http://localhost:5173/safebox/`. Leave "Allow public clients (Implicit Grant & PKCE)" set to **Allow**.
4. Copy the **App key** (never the app secret; it is not used).

## Environment variables

Create a local `.env` file:

```bash
VITE_DROPBOX_APP_KEY=your_dropbox_app_key
```

For the GitHub Pages build, add a repository **variable** (not a secret) named `DROPBOX_APP_KEY`
under Settings > Secrets and variables > Actions > Variables. The app key is public: it ships in the browser bundle.

## How sync works

- Sign-in is OAuth 2 + PKCE with a full-page redirect (no popups, no client secret). `token_access_type=offline`
  gives a long-lived refresh token stored on the device, so you stay signed in; access tokens refresh silently.
- Dropbox is the single source of truth. Editing requires being signed in; signed out (or offline) the app shows
  the local cache read-only.
- On open and whenever the app comes back into view, it compares the Dropbox file `rev` with the last synced `rev`
  and pulls if it changed.
- Saves use `files/upload` with `mode: update` + the last-known `rev`. If another device saved first, Dropbox rejects
  the write; the app pulls, re-applies the edit (per item by id/`updatedAt`), and retries once.
- First connect: if Dropbox has no vault yet, the local vault is uploaded. If both exist and differ, the Dropbox
  version is kept and the local copy is saved to `/backups/` in the app folder (and in this browser).

## Tests

```bash
npm test
```

## GitHub Pages deployment

This project is set up for static hosting with Vite:

- `vite.config.ts` uses `base: '/safebox/'`
- the app currently uses a React Router basename of `/safebox`

Before deploying, make sure the router basename matches the actual GitHub Pages repository path. If your repo name is different, update [`src/app/router.tsx`](src/app/router.tsx).

Typical deploy flow:

```bash
npm run build
```

Then publish the contents of `dist/` with your preferred GitHub Pages workflow.

## App behavior

- The source of truth is a vault JSON document (`myvault-data.json` in the Dropbox app folder)
- IndexedDB/localStorage store the latest local cached copy for faster reloads and read-only viewing
- If the user is not signed in, editing stays gated behind the Dropbox connection

The seeded categories currently include:

- License Plates
- Account Info

## Project structure

```text
src/
  app/           App shell and router
  components/    Shared UI pieces
  features/
    categories/  Category UI
    sync/        Dropbox auth (PKCE) and version-checked sync
    entries/     Entry UI
    storage/     IndexedDB cache
    vault/       Core vault types, seed data, store, and views
  pages/         Route-level pages
  styles/        Global styles
public/assets/   Images and font assets
```

## Notes

- `legacy-index.html` is kept as a reference from the earlier single-file version
- build artifacts like `dist/` and local env files are ignored by git


## Branding and icons

- **Logo:** `src/assets/safebox-logo.svg` (icon + "SafeBox" wordmark) and `src/assets/safebox-icon.svg` (icon only), traced from the SafeBox artwork. Both use `fill="currentColor"`, so the header logo follows the theme ink color (light on dark mode, dark on light mode). They are inlined by `src/components/brand/SafeBoxLogo.tsx`.
- **Favicons** (icon only), in `public/`:
  - `favicon.svg` switches with `prefers-color-scheme`: dark mark on light browser themes, white mark on dark ones.
  - PNG fallbacks: `favicon-32.png` / `icon-192.png` (light theme) and `favicon-32-dark.png` / `icon-192-dark.png` (dark theme), picked with `media` attributes.
  - `favicon.ico` (16/32/48, dark mark) and `apple-touch-icon.png` (180, dark mark on white).
  - The old `public/assets/vault.svg` was a Font Awesome Pro icon and has been removed.
- **Sync status icon:** the "Synced" state uses Lucide's `cloud-sync` icon from [lucide-react](https://lucide.dev/icons/cloud-sync) (ISC license), matching the rest of the UI's line icons.
- **License plates:** pressing (or focusing and pressing Enter/Space on) a license plate copies its number to the clipboard. A hint above the entries says "Press on a license plate to copy".
