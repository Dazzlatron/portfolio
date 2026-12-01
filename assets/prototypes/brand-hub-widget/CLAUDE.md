# Brand Hub widget

This is the **finished Brand Hub widget**: a grid of brand tiles that opens a tray of
resource categories and files. The component, styles and behaviour are done and signed
off. It runs here in Vite with React 17 and TypeScript, using sample data.

**The job:** put this widget into a **SharePoint (SPFx) web part** and connect it to the
real files, so each brand's tray lists the actual documents from SharePoint.

Read `src/components/BrandHub/HANDOVER.md` before starting. It has the props, the data
shape, and how the widget behaves.

## Getting started

Run Claude Code from the SPFx project with this folder added:

```
claude --add-dir path/to/brand-hub-preview
```

Opening instruction:

> Read CLAUDE.md and src/components/BrandHub/HANDOVER.md in brand-hub-preview. Move the
> BrandHub widget into this web part unchanged and get it running on the sample data.
> Then we'll replace the sample data with the real brands and files from SharePoint.

## Files

Copy all of these into the web part:

- `src/components/BrandHub/BrandHub.tsx`: the component
- `src/components/BrandHub/BrandHub.module.scss`: all styles; design tokens from Figma at the top
- `src/models/IBrand.ts`: the data types
- `src/assets/icons/`: file-type icons the component uses
- `src/components/BrandHub/sampleData.ts`: sample brands, categories and files. Use it
  so the widget works in the web part straight away, until the real data replaces it.
  It covers every case: brands with three cards, two, one, link only, and none.
- `src/assets/logos/`: logos for the sample data. Keep them until the real logos are in SharePoint.

Once the real data is in place, remove `sampleData.ts` and any logos no longer used.

## How the real files get into the trays

The widget doesn't fetch anything. It draws whatever it is given in its `brands` prop
(`IBrand[]`, defined in `src/models/IBrand.ts`). The work is a **data layer in the web
part** that reads SharePoint and builds that array:

```
SharePoint (brands, categories, files)
  → data layer in the web part (SPHttpClient or PnPjs)
  → IBrand[]
  → <BrandHub brands={...} />
```

What each part of the tray needs:

| Widget shows | Type | Where it comes from in SharePoint |
|---|---|---|
| A brand tile | `IBrand` | One brand: `id`, `name`, `logoUrl`, and the brand's categories in display order |
| A category card that lists files | `IDocumentCategory` | A group of files, for example a folder per category inside the brand's folder |
| A category card that opens a link | `ILinkCategory` | A URL, for example the brand's hub site |
| A file in the list | `IBrandDocument` | A file or folder: name, URL, size, last modified date and file type |

Mapping a SharePoint file to `IBrandDocument`:

- `id`: the item's unique id
- `name`: the file name (`Name` / `FileLeafRef`)
- `url`: the link that opens the file or folder (`ServerRelativeUrl` / `FileRef`)
- `modified`: last modified date as an ISO string (`TimeLastModified` / `Modified`)
- `sizeBytes`: file size in bytes (`Length` / `File_x0020_Size`). Leave it out for folders.
- `fileType`: work it out from the extension: `.pdf` to `pdf`, `.ppt/.pptx` to `ppt`,
  `.doc/.docx` to `doc`, `.xls/.xlsx/.csv` to `xls`, image extensions to `image`, video
  extensions to `video`, `.zip` to `zip`, folders to `folder`, anything else to `other`.
  `analytics` is for links to reports or dashboards. Decide how those are marked.

How the brands, categories and files are organised in SharePoint, and how they're read,
is the developer's call. The widget only needs the result to match `IBrand[]`.

## Rules

- **The widget is finished. Don't redesign or rewrite it.** Change the component only
  where the SPFx build needs it (for example, image imports). Say what you changed and why.
- **Keep React 17.** SPFx uses React 17. Don't use React 18 features such as `useId`
  (the component makes its own ids instead, so it works more than once on a page).
- **Don't change the visual design without asking.** Keep borders, 1px line weights,
  spacing, colours, and the curved join between the open tile and the tray as they are.
  If something looks like it needs a visual change, including for accessibility,
  propose it and check with design first.
- **Keep the accessibility behaviour.** This includes:
  - the ARIA attributes: `aria-expanded`, `aria-controls`, `aria-pressed`, the named
    region and the labelled groups
  - the polite live region that announces changes
  - the hidden file-type text next to each file
  - arrow-key movement between tiles and through the tray, Home and End, Escape
  - one tile in the Tab order at a time

  If a change breaks any of these, fix it rather than dropping it.
- **Keep the data shape in `IBrand.ts`.** Map SharePoint data onto these types in the
  data layer, not in the component. If the types have to change, say why.
- **Layout is based on the widget's width, not the screen's.** Keep the
  `ResizeObserver` approach. A web part can sit in a narrow column on a wide screen.
- Keep the plain-English comments in the code. Update them if the behaviour changes.

## Still to do

- [ ] Get the widget running in the web part on the sample data.
- [ ] Replace the sample data with a data layer that reads SharePoint and returns
      `IBrand[]`, including the extension-to-`FileType` mapping.
- [ ] Decide what to show while data is loading, and if loading fails. At the moment an
      empty `brands` array shows "No brands available.", which would also appear briefly
      during loading. Anything new on screen is a design decision, so check with design.
- [ ] Make the icon imports (`import x from '...png'`) work in the SPFx build: add a
      module declaration for `*.png` and `*.svg`, or switch to `require(...)`.
- [ ] Point `logoUrl` at the logos hosted in SharePoint. If a logo is missing, the tile
      shows the brand name instead.
- [ ] Make sure the page loads the `CoStar Brown` and `Inter` fonts. The widget doesn't load them.

## Checking the work

- `npm run dev` in this folder shows the widget with sample data at http://localhost:5173/.
  The web part should look and behave the same.
- Check all three widths: under 480px, 480 to 719px, and 720px or more.
- Check with real data: a brand with many files (the list should scroll and fade at the
  bottom), a category with no files, a brand with no categories, and a long file name.
- Check it with the keyboard only, and once with a screen reader.
- `npm run build` and `npm run lint` must pass in both projects.
