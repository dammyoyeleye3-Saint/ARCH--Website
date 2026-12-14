# ARCH’ — adding and editing work

This guide is for partners after the repository and Pages CMS have been connected. Routine editing takes place in the browser; it does not require ChatGPT, Node.js or a code editor.

## Open the editor

Open the project link in your invitation or visit [app.pagescms.org](https://app.pagescms.org/). Sign in with the account or email address that has access. Choose the ARCH’ repository and its `main` branch.

| Collection | Intended work |
| --- | --- |
| Studio | Completed projects and resolved architectural work |
| Workshop | Models, sculpture, fabrication and physical experiments |
| Drawing Board | Sketches, iterations, development and work in progress |
| Lab | Concepts, theory, digital art, animation and speculative work |

The eight starter entries preserve the current website's placeholders. You may replace them with real work or turn their **Published** switches off. New entries start unpublished.

## Add a project

1. Open the relevant collection and choose **Add project**. Choose a unique, clear filename if prompted, such as `courtyard-model.json`. Avoid reusing an existing filename.
2. Enter the project title and a **Display order** number.
3. Add a short label, description, credits and date as appropriate.
4. Complete the **Cover / primary media** media fields for the main frame.
5. Add supporting frames to **Supporting gallery**, arranging them in the order you want them shown.
6. Leave **Published** off while assembling the entry. Save to retain your changes.
7. When ready for the live portfolio, turn **Published** on and save again.
8. Wait for the successful GitHub deployment and check the live section.

Saving commits changes to the chosen branch. With this package's deployment configured, saves to `main` rebuild and publish the site; the CMS itself does not host it. See [Pages CMS's workflow explanation](https://pagescms.org/docs/how-it-works/).

**A saved unpublished entry is not confidential.** Its text and uploaded media remain visible in a public repository, including past committed versions. The generated website includes only media used by published projects; that does not make other repository files private. Keep private work outside this setup.

## Project fields

| Field | What to enter |
| --- | --- |
| **Project title** | The title shown above the project. |
| **Display order** | A whole number. Lower numbers appear earlier within the section. Use gaps such as 10, 20, 30 to leave room for future entries. |
| **Published** | On includes the project in the rendered portfolio. Off omits it. |
| **Project label** | A short note beside the project number, such as a project type or status. Remove the starter word “Placeholder” for finished entries. |
| **Project description** | Plain text describing the idea, context and process. Paragraph breaks are supported. This is not an HTML or Markdown editor. |
| **Authors and credits** | Authors, collaborators, photographers or other credits you wish to show. |
| **Project date** | Project date in `YYYY-MM-DD` form. It is descriptive metadata; it does not schedule publishing. |
| **Cover / primary media** | The large first media frame. |
| **Supporting gallery** | Supporting media frames, in the list order you set. |

The section is determined by the collection you are editing. Sorting the CMS's table changes the editor view; it does not replace the project's **Display order** value. Use distinct order numbers for deliberate placement.

## Cover and gallery media

Each frame uses the same fields. Select its **Media type**, then complete the relevant source field.

| Type | How to use it |
| --- | --- |
| **placeholder** | Retain a blank frame while preparing work. Enter a caption and placeholder label. |
| **image** | Upload or choose a photograph, render, plan or drawing in **Image upload**. Add **Image description (alt text)** text and a caption. |
| **video** | Choose an uploaded `.mp4` or `.webm` file in **Video upload**. An optional **Poster / link preview image** image gives it a cover before playback. The browser displays playback controls. |
| **link** | Enter a full `https://` address in **External link**, for example a hosted film's watch page. This is an external link, not an embedded video player. Add a caption and, if useful, a poster. |

Do not paste YouTube or Vimeo watch-page addresses into the local **Video upload** field. Use the **link** type. External destinations need an internet connection; uploaded local media is part of the static build.

### Shared media fields

| Field | Guidance |
| --- | --- |
| **Image upload** | Local image selected through the media picker. |
| **Video upload** | Local MP4/WebM file selected through the file picker. |
| **External link** | External HTTPS address for the link type. |
| **Poster / link preview image** | Optional local preview image for a video or link. |
| **Image description (alt text)** | Required for an image and for poster/link preview images: describe the visual content for someone who cannot see it, e.g. “Card model showing the central courtyard and stepped roof.” |
| **Caption** | Required visible text under the frame. Include drawing titles or media credits here when helpful. |
| **Placeholder text** | The label displayed when Type is placeholder. |
| **Image fit** | **contain** keeps the entire image visible; **cover** fills the frame and can crop the edges. Use contain for plans, sections and drawings where every edge matters. |

The first media frame remains large; gallery items use the supporting layout. More gallery items continue down the section. Real images keep the existing frame and drafting treatment.

## Prepare images and videos

Use a descriptive filename such as `courtyard-model-overview.jpg` rather than `image-final-final2.jpg`. Use different names when two files are different media. Keep letter case consistent.

For photographs and renders, an image around 1,600–2,400 pixels wide is a practical starting point. Use a larger drawing only where its detail needs it. These are editorial recommendations, not upload limits. Compress the file and check that text in plans remains legible. Prefer browser-ready JPG, PNG, WebP or AVIF rather than original camera files. Export GIFs only where their file size is reasonable.

Keep videos short and compressed. For long or high-resolution films, use an external watch link to avoid filling the repository with large media. MP4/WebM are containers; playback still depends on the codec and the viewer's browser, so test your actual export on desktop and a phone.

GitHub blocks regular repository files over 100 MiB, and Pages has hosting limits. See [GitHub's file-size guidance](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github) and [Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits). This package limits image-field uploads to 10 MB and video-field uploads to 20 MB. Use the external-link option for larger films. Plans and sections should be exported as supported images: PDF and SVG uploads are not exposed in this CMS configuration.

## Reorder, hide or remove work

To move a project earlier, lower **Display order**, save and check the next deployment. To reorder supporting images, move the items in the **Supporting gallery** list and save.

To hide a project from the portfolio, turn **Published** off and save. To remove its current entry completely, use the collection's delete control. Neither operation erases previous public commits.

To move work into a different section, create the destination entry and confirm it works before removing or unpublishing the original. Media can be reused by selecting the existing file.

## Replace or delete a media file

For a replacement, upload the new file with a new name, select it in every relevant project field, save those projects and confirm a successful deployment. Then remove the unused old file if desired.

Before deleting an image or video, remove every reference to it from project cover, gallery and poster fields. The build checks local file references in published projects. If a save removes a file while a published project still points to it, the build fails and the last successful website remains in place until the reference is fixed. Unpublished entries can be incomplete, but repair their references before publishing them again.

Deleting a file from the media library does not automatically repair the project's text fields, and deleting a project does not automatically remove every uploaded image. Check shared usage first.

## Check that your update reached the site

After saving, a repository maintainer can inspect the latest **Actions** run on GitHub. Once deployment succeeds, reload the public section; use Ctrl+F5 if the browser shows an older copy.

Check the title, spelling, order, captions, author credits, image crops and video playback. For a plan or section, check that the full drawing is readable. View a narrow screen as well as desktop.

If the entry is missing, check that you saved on `main`, **Published** is on and the build succeeded. If another member changed the same entry while you were editing, review the conflict presented by the CMS before saving.

## What partners can change

The forms expose portfolio content and uploaded media. They do not expose the homepage SVG, apostrophe interaction, blueprint scripts or page templates. Layout or animation changes need a maintainer to edit the source and test the result.

Partners invited as CMS collaborators do not need direct GitHub repository write access. The manager controls invitations; custom per-collection roles require an appropriate hosted plan. See [Pages CMS collaborator guidance](https://pagescms.org/docs/guides/collaborators/).

## If something goes wrong

Correct a typo or incorrect media selection and save again. If a larger change needs to be undone, ask the maintainer to follow the recovery section in [DEPLOYMENT.md](DEPLOYMENT.md). Avoid replacing the repository with an old ZIP, which could discard other members' newer work.

For a local preview after pulling the latest CMS changes, run `node scripts/build.mjs`, then open `website/dist/index.html`. Editing JSON alone does not update an already-generated local preview. The hosted version rebuilds automatically after saves once deployment is connected.
