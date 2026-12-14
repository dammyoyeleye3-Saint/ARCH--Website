# Pages CMS configuration notes

The repository-root `.pages.yml` exposes four JSON project collections and one shared media library. Each project's title, description, credits, date, order, visibility, primary media and supporting gallery are editable. The homepage, logo geometry, animation code and templates are not exposed as CMS content.

## Content contract

Each project is one `content/<section>/<filename>.json` file. The section comes from its folder: `studio`, `workshop`, `drawing-board` or `lab`. New filenames use the title; filenames do not determine project order. `order` is a whole number from zero and lower numbers appear first. `published` controls inclusion in generated portfolio pages. `date` is optional and is stored as `yyyy-MM-dd`; it does not schedule publication. Description and credits are plain text.

`cover` and each item in `gallery` use the reusable `media-item` component. The media type selects which fields the build reads. The editor displays all fields; leave irrelevant fields blank. An `image` uses `image`; a `video` uses `video` and optionally `poster`; a `link` uses `url` and optionally `poster`; a `placeholder` uses `placeholder`. Captions identify the frame. Uploaded images and posters need useful `alt` text. The builder validates these conditional requirements because the editor's simple object form does not hide fields by media type.

Gallery order is the list order. Changing the CMS table's sort option only changes the editor view; change the project's Display order field to change the public site.

## Media paths

Uploads are stored under `website/static/assets/uploads`. The explicit output prefix is the relative path `assets/uploads`, so a saved image path can be `assets/uploads/model.jpg`. This supports a GitHub Pages project subdirectory, a custom domain and local file opening without changing content. The build copies uploads to the matching output location. The configuration deliberately uses the explicit object form; the CMS shorthand would add a leading slash.

Raster images are allowed up to 10 MB per image field; MP4/WebM clips up to 20 MB. These are this project's chosen limits, not a promise about every hosting service's limits. Optimise images well below those limits for normal use. PDF and SVG plan uploads are not configured: export the visible drawing as a raster image. Original logo SVGs remain part of the website's design files.

The media library is shared across sections. Before deleting an upload, remove references to it from every project that uses it. An uploaded file may be public even when its associated project is unpublished. Do not store confidential drafts, credentials or private client documents in a public repository.

## Publishing and access

Pages CMS saves content to GitHub. It does not generate this website by itself. The supplied GitHub Actions workflow must be enabled and configured; after a content commit, the build generates HTML and publishes only after successful validation.

`published: false` excludes a project from generated pages. It is not a privacy control: JSON content, media and repository history remain public in a public repository. All starter entries are published to preserve the existing preview; new entries default to unpublished.

Pages CMS basic collaborators can edit the configured content and media. Managers with GitHub repository write access control configuration and invitations. Hosted granular roles and collection-specific access restrictions require Pages CMS Pro; this configuration does not depend on those features.

The configuration has been checked against the public documentation. Account authorisation, the hosted editor UI, actual uploads through Pages CMS and live publishing require the group's repository and account setup; those are not established by this ZIP.

## Primary documentation

Checked 13 December 2026:

- [Configuration overview](https://pagescms.org/docs/configuration/)
- [Collections and files](https://pagescms.org/docs/configuration/content/)
- [JSON and other file formats](https://pagescms.org/docs/configuration/content/formats/)
- [Collection views and sorting](https://pagescms.org/docs/configuration/content/view/)
- [Media input and output paths](https://pagescms.org/docs/configuration/media/)
- [Fields, lists and validation](https://pagescms.org/docs/configuration/fields/)
- [Reusable components](https://pagescms.org/docs/configuration/components/)
- [Date storage format](https://pagescms.org/docs/configuration/fields/date/)
- [Invite collaborators](https://pagescms.org/docs/guides/collaborators/)
- [Free and Pro features](https://pagescms.org/docs/billing/)
