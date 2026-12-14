# ARCH’ — what changed in this version

## Starting point

The supplied source ZIP contains the original editable static website, identified in its README as published version 12. The input archive SHA-256 is:

```text
a3fa38f7863043c1d1f0d41ea791b74802c2799afbcd5b480cb9f66e060de46e
```

The original ZIP and live ChatGPT website were not modified.

## Preserved

- The homepage, custom logo geometry, blue construction drawing, pointer reveal and apostrophe transition.
- Original drawing scripts, original stylesheets, logo and favicon, copied without content changes.
- Four section identities, introductions, navigation, project layout and placeholder content.
- Static HTML output, relative asset URLs and the ability to open the built website directly from disk.

## Added

- Separate JSON project collections for Studio, Workshop, Drawing Board and Lab.
- Pages CMS forms for titles, labels, descriptions, credits, dates, order, visibility, cover media and galleries.
- A dependency-free Node build that renders the collections into the existing section layouts.
- Media frames for uploaded raster images, short MP4/WebM files and external HTTPS links. Images use contain by default to avoid cropping plans; cover is an optional crop-to-fill mode.
- A small additional stylesheet for these new content types. It does not replace the original CSS.
- A GitHub Actions workflow to test, build and publish website/dist after main-branch updates.
- Local preview server, integration tests and setup/content guides.

## Folder responsibilities

Edit `content/` through Pages CMS for projects. Edit `website/templates/` and `website/static/` only for intentional design or functionality changes. The generated `website/dist/` is included for this ZIP preview but excluded from Git so later builds cannot publish an accidentally stale committed copy.

New projects default to unpublished. The eight imported placeholder projects remain published to preserve the starting layout. Lower numeric order values appear first; ties use filenames. Supporting images follow their stored list order.

Only uploads referenced by published projects are copied into website/dist. Other files are retained in the source media library. This reduces unused public-site files; it does not make repository contents private.

## Omitted from the new public-project package

The original design-reference images/recording, ChatGPT hosting metadata and the older nested downloadable portfolio ZIP are not needed by the running site and are omitted. They remain in the untouched original backup. This is why the CMS package is much smaller than the source backup.

## Build and hosting boundaries

The supplied website preview requires no installation. Rebuilding locally requires Node.js; the build has no third-party package dependencies. GitHub Actions supplies Node during online publishing. The visitor's browser receives ordinary HTML, CSS, JavaScript and media, and does not connect to Pages CMS or ChatGPT.

Preparing the package does not create a repository, sign into Pages CMS, invite collaborators, publish a website or change DNS. Those setup steps are documented, and their live tests are listed in [VERIFICATION.md](VERIFICATION.md).
