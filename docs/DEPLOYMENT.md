# ARCH’ — deployment and account setup

This guide takes the prepared package from your computer to GitHub Pages and connects Pages CMS. No accounts or domain settings have been changed by preparing the package.

## A. What you need

| Item | Purpose |
| --- | --- |
| A GitHub account | Owns the project repository and hosting settings |
| GitHub Desktop | Uploads and updates the complete folder without command-line Git |
| A Pages CMS account | Provides forms for editing projects and media |
| A custom domain, later | Gives the site a chosen address |

A domain purchase can wait: start with the supplied GitHub Pages address. A GoDaddy website-builder subscription is not needed to host this package on GitHub Pages.

For the free route, use a public repository. Public GitHub repositories expose saved drafts, uploaded media and commit history as well as code. The site's **Published** switch is a display control, not a privacy control. GitHub documents which plans support Pages in [its Pages guide](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site).

## B. Create the repository with GitHub Desktop

### Install and create an empty repository

1. Create or sign into your account at [github.com](https://github.com/).
2. Install [GitHub Desktop](https://desktop.github.com/) and sign in to the same account.
3. Select **File → New repository**.
4. Set the name to `arch-website`.
5. Choose a **Local path**, such as `Documents/GitHub`. Desktop will create a child folder named `arch-website` there.
6. Leave the README, Git ignore template and licence choices unselected; the package already supplies its working files.
7. Create the repository and use **Repository → Show in Explorer** to open its folder.

These are GitHub Desktop's repository-creation options; see the [official first-repository tutorial](https://docs.github.com/en/desktop/overview/creating-your-first-repository-using-github-desktop).

### Copy the package into it

1. In a separate Explorer window, extract the ZIP and open the inner folder containing `package.json` and `START_HERE.html`.
2. In Explorer, enable **View → Show → Hidden items** so you can verify files beginning with a dot are included. Also enable file-name extensions if they are hidden.
3. Copy **all contents of that folder** into the new `arch-website` folder. Include `.pages.yml`, `.github` and `.gitignore`.
4. Do not copy the enclosing `ARCH_CMS_Ready` folder itself. The target should contain `arch-website/package.json`, not `arch-website/ARCH_CMS_Ready/package.json`.
5. Keep the original export ZIP, sketches and reference recordings outside this new repository. They are not required for publishing.

Do not upload only `website/dist`. That would publish the current view without the files needed for future CMS updates.

### Commit and publish

1. Return to GitHub Desktop and review the **Changes** list. The copied source files should appear; `website/dist` should be absent because `.gitignore` excludes generated files.
2. Enter `Add ARCH website and CMS setup` in the summary field and commit the files.
3. Use a branch called `main`, which the included workflow expects. If your branch has another name, rename it to `main` before continuing; GitHub's [branch-renaming guide](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-branches-in-your-repository/renaming-a-branch) explains the repository controls.
4. Click **Publish repository**. Keep the name `arch-website` and select the intended owner. For free GitHub Pages hosting, deselect **Keep this code private** only when the group is ready for these files to be public.
5. Publish, then open **Repository → View on GitHub**.
6. On GitHub, check that `.pages.yml`, `.github`, `content`, `website` and `package.json` appear at the root. Open `.github/workflows/deploy.yml` to confirm it was included.

GitHub documents the publication controls in [publishing an existing project](https://docs.github.com/en/desktop/adding-and-cloning-repositories/adding-an-existing-project-to-github-using-github-desktop?platform=windows).

## C. Enable GitHub Pages

1. On the GitHub repository, open **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Keep the included `.github/workflows/deploy.yml`; do not add another starter workflow.
4. Open **Actions** and select the included deployment workflow. Use **Run workflow**, choose `main`, then run it. An initial run before Pages was enabled may have failed; running it after configuration resolves that setup issue.
5. Open the run and wait for its build and deployment jobs to succeed.
6. Return to **Settings → Pages** and use the website address displayed there. For a project repository it normally has the form `https://ACCOUNT.github.io/arch-website/`.

The workflow builds from the source and publishes only `website/dist`. It does not publish the repository's documentation or project JSON as part of the site, although those files remain visible in the public repository. Later pushes to `main`, including Pages CMS saves, trigger a new build.

Reference: [GitHub Actions as a Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

### Check the first deployment

Visit the live homepage, open the apostrophe menu, visit each section and return home. Check a narrow browser window as well as desktop. No real project photographs are included yet; the eight existing placeholder entries should remain visible.

## D. Connect Pages CMS

1. Visit [app.pagescms.org](https://app.pagescms.org/) and sign in with the GitHub account that manages the repository.
2. Follow the prompts to install the Pages CMS GitHub App on the account or organization that owns `arch-website`.
3. Where GitHub offers a repository selection, grant access to this repository.
4. Return to Pages CMS, search for `arch-website` and open it.
5. Select the `main` branch. The root `.pages.yml` already describes the four collections and media library; no configuration needs to be pasted manually.
6. Open **Studio** and check that the starter entries and their values appear in the form.

These connection steps follow the [Pages CMS quick start](https://pagescms.org/docs/quick-start/).

### Test one complete save

Open a starter project, change a harmless caption, save, then check the new run in GitHub **Actions**. After a successful deployment, refresh the corresponding live section. Restore the caption and save again if you want to retain the starter copy.

This first signed-in test is necessary: the package's local checks cannot verify your GitHub permissions, Pages settings, GitHub App installation or account-specific editor behaviour. A saved file is not proof of a successful deployment; confirm the workflow result and live page.

## E. Give partners access

The repository manager can open the project in Pages CMS, choose **Collaborators → Invite collaborator**, and invite each partner by email. Partners sign in using the invited address; a GitHub account is not required for this content-editing role. Start with one partner and check an edit together. Basic collaboration is included in the hosted Free plan; custom granular roles are a separate paid feature. See [collaborator guidance](https://pagescms.org/docs/guides/collaborators/) and [current pricing](https://pagescms.org/pricing/).

Give partners [CONTENT_GUIDE.md](CONTENT_GUIDE.md). Keep repository administration with the people maintaining the site. On this configuration, CMS editors manage the four project collections and uploaded media; the homepage animation source is not exposed as an editable content form.

## F. Connect a GoDaddy domain later

First confirm that a domain has actually been registered. A GoDaddy placeholder website alone does not provide a custom domain to connect.

1. In GitHub **Settings → Pages → Custom domain**, enter the chosen hostname and save it before changing DNS. This setup uses Actions; a repository `CNAME` file is not needed.
2. In GoDaddy **Domain Portfolio**, select the purchased domain and open **DNS**.
3. For a `www` address, create or update its **CNAME**: name `www`, value `ACCOUNT.github.io`. Replace `ACCOUNT` with the actual GitHub user or organization. Do not include `https://`, the repository name or `/arch-website/`.
4. If you also want the bare domain to work, configure its root records using the current [GitHub DNS table](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site). Preserve unrelated email and verification records.
5. Wait for the DNS check and certificate, then enable **Enforce HTTPS** in GitHub when available. Test both the chosen address and its intended alternate.

GoDaddy's [CNAME instructions](https://www.godaddy.com/en/help/add-a-cname-record-19236) explain the record editor. GitHub's [HTTPS guide](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https) covers the certificate setting. Domain registration remains separate from website hosting.

## G. Local updates and backups

CMS saves happen online. Before editing the local repository, open GitHub Desktop, choose **Fetch origin**, and **Pull origin** if offered so you have your partners' latest changes. Edit source, run the build, review the result, commit and **Push origin**. Do not overwrite fresh CMS files with an old ZIP.

The built preview included in this package is a snapshot. To refresh it from the latest source, install Node.js 24 LTS, open Command Prompt in the repository root and run:

```sh
npm run build
npm test
npm run preview
```

Visit `http://127.0.0.1:8000`; Ctrl+C stops the preview. There is no dependency-installation step. Saving an HTML file inside `website/dist` is temporary: the next build replaces it.

Keep the original export and occasional copies of the latest repository outside the working folder. GitHub history also records committed changes.

## H. Recover a mistake

For a content mistake, correct it in Pages CMS and save again. To remove an item from the public page, turn **Published** off; that does not erase it from repository history.

For a wider bad update, a maintainer can fetch/pull in GitHub Desktop, open **History**, right-click the specific unwanted commit and choose **Revert Changes in Commit**, then push the resulting commit. This preserves the history while undoing that change. For several commits, review them newest first so you do not undo unrelated partners' work. Reference: [reverting in GitHub Desktop](https://docs.github.com/en/desktop/managing-commits/reverting-a-commit-in-github-desktop).

A build failure prevents that update from reaching the site. The previous successful deployment normally remains available. Read the failed step in **Actions**, correct the named content or file issue, and save again.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Pages CMS shows no collections | Is `.pages.yml` at the repository root on the selected branch? |
| Repository is missing in Pages CMS | Did you install the GitHub App on the correct owner and grant this repository access? |
| No workflow appears | Did `.github/workflows/deploy.yml` reach GitHub, without an extra enclosing folder? |
| Save succeeds but site stays unchanged | Check the branch is `main`, **Actions** succeeded and browser cache is refreshed. |
| First deployment fails | Check **Settings → Pages → Source → GitHub Actions**, then rerun the workflow. |
| A new project is missing | Check **Published**, save, then wait for a successful build. |
| Missing media error | Restore the referenced file or update every relevant field to an existing file. Filename case matters on hosting. |
| Local preview is old | Pull the latest source and run the builder again. |
| `node` or `npm` is not recognised | Install Node.js, reopen Command Prompt and run from the project root. |
| No `website/dist` after cloning | Expected: it is generated and Git-ignored. Run `npm run build`. |

Reference links were checked on 13 December 2026. Interface labels and service plans may change; the linked official guides are the current source for account setup.
