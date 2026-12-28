# Pguide · CrackleHacks submission

**Deadline verified on [Devpost](https://cracklehacks.devpost.com/) — December 30, 2026 at 5 pm EST (22:00 UTC), December 31 at 2 am Dubai time.** Aim to finish on December 30 in Dubai.

## Completed locally

- [x] Pguide branding, legacy browser storage preserved, unfinished assistant removed from navigation.
- [x] Startup, lint, build, 11 server tests and six care tests. Live basil journey through journal. Other modes checked with fixtures.
- [x] [README](../README.md), lockfile, empty key template, [architecture](ARCHITECTURE.md) and [photo credits](../IMAGE_CREDITS.md).
- [x] Proposed files checked for the configured key and common secret patterns. Environment, local usage, dependencies and build output ignored.
- [x] [Eight images](screenshots/), [submission copy](DEVPOST.md) and [recording script](DEMO_SCRIPT.md).
- [x] Registration and existing Devpost project located. Public GitHub repository located. The remote only contains the initial README at review time.

## Owner actions before the deadline

- [ ] Review eligibility, team details, build dates and attribution against current event rules. Confirm the deadline has not changed.
- [ ] After approving publication, review and stage from the project root in PowerShell.

```powershell
git status -sb
git add -- .env.example .gitignore .oxlintrc.json IMAGE_CREDITS.md README.md index.html package.json package-lock.json vite.config.js public server src submission
git diff --cached --name-only
git diff --cached --check
git check-ignore -v .env server/usage.local
```

- [ ] Inspect the staged changes locally. Stop if any private data, real key, runtime file or unintended artifact appears. Only after review, publish with

```powershell
git commit -m "Build Pguide plant assessments, garden journal and daily care for CrackleHacks"
git push origin main
```

- [ ] Open [GitHub](https://github.com/rahmafoud231-ops/Pguid-) signed out. Verify src, server, public, package-lock.json, setup and images are accessible. Test the README from a clean checkout. Keep the existing repository name.
- [ ] Record a 2–3 minute local demo, upload it and verify playback signed out. Keep secrets and private notes off screen. No public deployment is required. Never share a localhost link as a hosted demo.
- [ ] Edit the existing **Pguide** project (ID 1614988). Trim the trailing space in the title. Paste the tagline, description, story, technologies and credits. Add the source and video URLs and upload screenshots in numeric order. Label the collection as demonstration data.
- [ ] Preview every link and image. Check the project’s final status directly. The event association and draft status differ. Complete any remaining submission step before the deadline and retain confirmation. Avoid creating a duplicate entry.
