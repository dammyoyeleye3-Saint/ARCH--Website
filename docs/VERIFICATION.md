# ARCH’ — verification and remaining checks

Prepared on 13 December 2026 from the supplied ARCH source ZIP. This report separates file/build verification from account and browser testing.

## Completed checks

| Check | Result |
| --- | --- |
| Original source archive | ZIP integrity passed; original was read and retained unchanged |
| Homepage and original design files | Eight original files are byte-for-byte unchanged in both the static source and the generated website |
| Four section page layouts | Original mastheads, introductions, back links, continuation navigation and footers retain the same DOM structure |
| Original portfolio content | Eight projects and 24 placeholder frames retain their titles, reference numbers, descriptions, labels and captions |
| Generated page references | All 70 local HTML references resolve; the starter build contains no external asset references |
| Content integration | 13 automated Node integration tests pass |
| Local HTTP preview | Homepage, four sections and additional media stylesheet returned the expected bytes; a partial-content request passed |
| CMS configuration | YAML parses; four JSON collections and their component fields match all eight supplied records; documented Pages CMS options checked |
| Deployment workflow | YAML parses; build/test steps precede deployment; only website/dist is uploaded; publication is limited to main, excluding pull requests |
| JavaScript | New scripts and original browser scripts pass syntax checks |

The immutable-file comparison covers `index.html`, `drawing.js`, `sheet-guides.js`, `site.css`, `folio-drawing.js`, `folio-drawing.css`, `assets/brand.svg` and `assets/favicon.svg`. Their hashes are recorded in [original-assets.sha256.json](original-assets.sha256.json).

### Content scenarios exercised

The automated checks use temporary sample records, not changes to your projects. They cover adding, removing and ordering projects; an empty collection including a missing Git directory; excluding drafts and their otherwise unused media; HTML escaping; image paths with spaces and a leading slash; expandable galleries; credits and dates; local video and external-link markup; missing images and alternative text; unsafe paths and link schemes; invalid dates, orders and publishing values; relative resource URLs; repeatable builds; and removal of unused output media.

Video tests verify generated markup and file handling. They do not prove playback of a real encoded film. External video links need an internet connection when clicked.

Run the checks again from the project root with:

```sh
npm test
npm run build
```

## Not completed here

| Check | Why it remains |
| --- | --- |
| Fresh visual/browser regression, including narrow/mobile screens | The code runtime has no working browser binary; a separate browser could not access its local preview. No new screenshot or interaction-test pass is claimed. |
| Signed-in Pages CMS editing, saving and uploading | Requires your GitHub repository and authorized CMS account connection |
| Actual GitHub Actions run and public URL | Requires publishing the prepared repository and enabling Pages |
| Custom domain, DNS and HTTPS | Requires an owned domain and account configuration |
| Partner editing access | Requires invitations from the repository/CMS manager |

The user's prior offline test applies to the original export. This package preserves its homepage and animation files exactly, and the original section structures passed a static comparison. A browser check of the new built copy is still appropriate before presentation or public launch.

## Short acceptance check

1. Open `website/dist/index.html` from the extracted ZIP. Check opening linework, pointer reveal, apostrophe menu, Escape/back and all four sections.
2. Check a narrow window or phone after hosting. The existing responsive rules were preserved; no new mobile hardware test was performed here.
3. After connecting the repository and Pages CMS, change one caption, save on `main`, and confirm both a successful Actions run and the changed live caption.
4. Add one real image with a caption and alternative text. Confirm its fit and construction-frame alignment.
5. Add a draft and confirm it is absent from the live section. Publish it, confirm it appears, then change its order and verify the move.
6. If using video, try a short actual clip in the browsers your partners use. A filename extension alone does not guarantee codec support.

See [deployment instructions](DEPLOYMENT.md) and [partner editing instructions](CONTENT_GUIDE.md) for the corresponding steps.
