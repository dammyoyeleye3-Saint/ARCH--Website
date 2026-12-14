# ARCH’ — start here

Your second version is prepared for independent hosting and content editing. The original source backup remains separate. This package has not been connected to a GitHub account, Pages CMS account or domain, and it has not changed the existing ChatGPT website.

## 1. Open the website

1. Extract the entire ZIP into a new folder.
2. Open `website`, then `dist`, then double-click `index.html`.
3. Check the homepage, apostrophe navigation and four sections as before.

No installation is needed to view this supplied build. It still uses local files. Future external video links require an internet connection when followed.

## 2. Understand the change

The project titles, descriptions, credits and media are now stored in editable project files. Pages CMS will provide a browser form for these files once you connect the repository.

After setup, an editor saves a project in Pages CMS. That save becomes a GitHub commit; the included workflow rebuilds the four portfolio pages and publishes them. The finished pages remain ordinary HTML. [How Pages CMS works](https://pagescms.org/docs/how-it-works/).

| You want to… | Where to do it |
| --- | --- |
| Add or edit a project | Pages CMS |
| Upload an image, plan or video | Pages CMS media fields |
| Change the project order | The project's numeric **Display order** field |
| Hide a project from the portfolio | Turn **Published** off and save |
| Change homepage animations or page design | Edit the source code |
| Change the website address | GitHub Pages settings and the domain's DNS |

## 3. Complete the one-time setup

Follow [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) in this order:

1. Create a GitHub account and install GitHub Desktop.
2. Create a new repository and copy this package's **contents** into it.
3. Publish the repository, using the `main` branch.
4. Choose **GitHub Actions** as the GitHub Pages publishing source.
5. Run the included deployment workflow and open the resulting website.
6. Connect the repository at [app.pagescms.org](https://app.pagescms.org/).
7. Make one small test edit and confirm it reaches the live website.
8. Invite your partners to Pages CMS.
9. Connect a custom domain later, once it has been purchased.

**Check the repository root:** `.pages.yml`, `.github`, `package.json`, `content` and `website` must be at the first level. Do not upload only the ZIP or put everything inside an extra `ARCH_CMS_Ready` folder.

GitHub Pages is available for public repositories on GitHub Free. The public website and repository will be accessible to others; ChatGPT's existing access restrictions do not transfer. [GitHub Pages documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site).

## 4. Add your first real project

Once connected, open Studio, Workshop, Drawing Board or Lab in Pages CMS. Open a starter project or create a new entry. Add a title, description, cover image and supporting media, then set **Published** on when ready. Save and wait for a successful deployment.

[docs/CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md) explains every field, image preparation, ordering, drafts and recovery.

The starter entries contain no invented projects or photographs. Replace or unpublish them as your real work is added.

## 5. Optional: rebuild on your computer

You do not need Node.js for routine editing through the connected CMS. It is needed only if you want to generate or test updates locally.

1. Install [Node.js](https://nodejs.org/en/download), choosing version 24 LTS; this project supports Node 22 or later.
2. Open the package folder in Windows File Explorer.
3. Click the address bar, type `cmd`, and press Enter.
4. Enter:

```sh
node scripts/build.mjs
```

5. Reopen or refresh `website/dist/index.html`.

For a local web address, run `npm run preview` and visit `http://127.0.0.1:8000`. Keep the command window open during the preview. Ctrl+C stops it. Run `npm test` when checking code or template changes.

Never edit `website/dist` as your source: rebuilding replaces it. The generated folder is deliberately excluded from Git because GitHub builds a fresh copy from the editable content.

## Before inviting everyone

- Confirm the first live site matches the local version.
- Confirm a Pages CMS edit publishes successfully.
- Let one partner test their individual editing access.
- Agree who owns the repository and domain and who maintains the design.
- Keep the original ZIP as a separate backup.

Turning **Published** off hides a project from the portfolio, not from a public repository. Saved drafts, uploaded media and older committed versions remain public. Keep confidential work outside this repository.

## What has been checked

Eight original files, including the homepage and all original drawing scripts and styles, are unchanged. The existing section structures and placeholder content were compared, and 13 content integration tests pass. Local HTTP serving and configuration checks also pass. A fresh visual browser test and the signed-in Pages CMS/GitHub deployment test remain to be done. See the [verification report](docs/VERIFICATION.md) and [change notes](docs/CHANGES.md).
