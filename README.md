# Rajendra Criminal Law Firm — Astro Site

Modern, minimal Astro website for the criminal defence practice in Chennai.

## Stack
- Astro 4.x
- Tailwind CSS
- Static output

## Setup
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```

The `dist/` folder is ready for Cloudflare Pages.

## Deploy to Cloudflare Pages
1. Connect this repository.
2. Build command: `npm run build`
3. Output directory: `dist`
4. Add custom domain `criminaladvocate.in`.

## Repository and deployment
- **Source of truth:** `Rajendra-Criminal-Law-Firm/criminaladvocate.in` (moved from `lawyerchennai01/criminaladvocate.in` on 2026-12-13; GitHub redirects the old URL). `Rajendra-Criminal-Law-Firm/criminaladvocate-backup` is an empty placeholder repository and is not deployed.
- **Hosting:** Cloudflare Pages project `criminaladvocate-site` (build `npm run build`, output `dist`, production branch `main`). Custom domains `criminaladvocate.in` and `www.criminaladvocate.in` are attached to that project. The earlier projects `criminaladvocate` and `criminaladvocate-in` are still linked to the old repository path, no longer serve the domains and can be retired.
- **Workflow:** work on a branch, open a pull request, check the Cloudflare preview, then merge. Merging to `main` deploys to production.
- **Generated content:** `scripts/migrate-wordpress.mjs`, `scripts/build-tag-map.mjs` and `scripts/build-recreated.mjs` regenerate site data and redirects; `scripts/check-links.mjs` checks the build.
