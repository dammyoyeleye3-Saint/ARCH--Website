# ARCH’ — CMS-ready website

This package prepares the existing ARCH’ website for Pages CMS and GitHub Pages. It includes a working local website, editable project files, a content builder, the CMS configuration and an automatic publishing workflow. Account connections and online deployment still need to be completed.

**Start by opening `START_HERE.html` in your browser.** The same overview is available in [START_HERE.md](START_HERE.md).

| Task | Guide |
| --- | --- |
| Preview the supplied website | Open `website/dist/index.html` |
| Set up GitHub, hosting, Pages CMS and a domain | [Deployment guide](docs/DEPLOYMENT.md) |
| Add work, upload media and publish updates | [Content guide](docs/CONTENT_GUIDE.md) |
| Check what was tested | [Verification report](docs/VERIFICATION.md) |
| Review changes from the original export | [Change notes](docs/CHANGES.md) |

## Local commands

For rebuilding or testing, install Node.js 24 LTS (Node 22 or later is supported). There are no package dependencies, so `npm install` is not required. Run commands from the folder containing `package.json`.

```sh
npm run build
npm test
npm run preview
```

The preview address is `http://127.0.0.1:8000`. Stop the preview with Ctrl+C. To run just the builder without npm, use `node scripts/build.mjs`.

The `website/dist` directory is generated. It is included in this ZIP for immediate preview and ignored by Git. Edit the files under `content`, `website/templates` or `website/static`, then rebuild; direct edits to `dist` will be replaced.

## Project structure

| Path | Purpose |
| --- | --- |
| `content/studio`, `content/workshop`, `content/drawing-board`, `content/lab` | One JSON file per project |
| `website/static` | Homepage, styling, animation scripts, SVGs and uploaded media |
| `website/static/assets/uploads` | Media uploaded through Pages CMS |
| `website/templates` | Four section page templates |
| `website/dist` | Generated website, ready to open or publish |
| `.pages.yml` | Content fields and media library exposed in Pages CMS |
| `.github/workflows/deploy.yml` | Build and deployment workflow |
| `scripts` | Local build and preview tools |

The eight starter projects preserve the existing placeholders. They are marked published so the supplied preview retains the current layout. New projects default to unpublished.

**Public repository means public files.** An unpublished project is omitted from the rendered portfolio; its saved text, images and Git history are still accessible in a public GitHub repository. Use this setup only for material the group is willing to make public.
