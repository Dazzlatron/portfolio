# Brand Hub widget — handover

A React component that shows a grid of brand tiles. Clicking a tile opens a tray
below its row with that brand's resource categories. A "documents" category lists
files (sortable by name, newest or type); a "link" category opens a URL in a new tab.

This is the finished widget. It runs here in a Vite + React 17 + TypeScript app with
sample data, and is written to drop into an SPFx web part (React 17, `.module.scss`, no
other runtime dependencies). What's left is connecting it to the real SharePoint files.
See "How the real files get into the trays" in `CLAUDE.md`.

## Files

```
src/components/BrandHub/BrandHub.tsx          the component
src/components/BrandHub/BrandHub.module.scss  all styles (design tokens at the top, from Figma)
src/components/BrandHub/sampleData.ts         sample data, used until the real SharePoint data replaces it
src/models/IBrand.ts                          data types
src/assets/icons/                             file-type icons (used by the component)
src/assets/logos/                             brand logos (used by the sample data)
```

## Running it here

```
npm install
npm run dev      # the widget with sample data
npm run build    # type-check + build (passes)
npm run lint     # passes
```

## Usage

```tsx
<BrandHub brands={brands} defaultBrandId="costar" headingLevel={3} />
```

| Prop             | Type                  | Notes |
|------------------|-----------------------|-------|
| `brands`         | `IBrand[]`            | Required. Order here is order on screen. An empty array shows "No brands available." |
| `defaultBrandId` | `string`              | Brand open on first load. Falls back to the first brand. |
| `headingLevel`   | `2 \| 3 \| 4 \| 5`    | Level of the (visually hidden) brand heading; the category heading is one below. Default 3, to sit under a web part title (h2). |

## Data shape (`src/models/IBrand.ts`)

- `IBrand` — `id`, `name`, `logoUrl`, `categories[]`
- `IBrandCategory` is one of:
  - `kind: 'documents'` — `id`, `label`, `description?`, `documents[]`
  - `kind: 'link'` — `id`, `label`, `description?`, `url`
- `IBrandDocument` — `id`, `name`, `fileType`, `sizeBytes?`, `modified` (ISO date string), `url`
- `fileType` is one of `pdf ppt doc xls image video zip analytics folder other`.
  Anything unknown shows the SharePoint icon. **Mapping from a real file extension
  to `fileType` is not written yet** — that belongs in the data layer.

## What's still to do on the SPFx side

1. **Real data.** Bring `sampleData.ts` and `src/assets/logos/` across so the widget
   works in the web part straight away (every URL in it is `#`). Then replace it with a
   data layer that reads the real brands and files from SharePoint and maps them to the
   types above. `CLAUDE.md` says what the widget needs. The component can mount before data arrives, but
   while `brands` is empty it shows "No brands available.", so a loading state needs deciding.
2. **Image imports.** The component does `import pdfIcon from '../../assets/icons/PDF.png'`.
   Vite handles that; in SPFx you may need a `*.png` / `*.svg` module declaration,
   or switch to `require(...)`.
3. **Fonts.** Styles use `'CoStar Brown'` and `'Inter'` (falling back to Segoe UI /
   Arial). The widget doesn't load them — the page or tenant theme must.
4. **Logos.** In production `logoUrl` will presumably point at SharePoint-hosted images.
   If a logo is missing or fails to load, the tile shows the brand name instead.

## Behaviour worth knowing

- **Layout follows the widget's own width, not the screen** (via `ResizeObserver`):
  under 480px → 2 columns, 480–719px → 3, 720px+ → 4. Max width 948px. Thresholds are
  constants at the top of `BrandHub.tsx`.
- **The tray sits below the whole row** using flexbox `order`, while staying directly
  after its tile in the HTML, so Tab and screen-reader order are correct.
- **Multiple instances on one page are safe** — each gets its own id prefix.
- **Keyboard:** one tile is in the Tab order; arrow keys move between tiles and into/out
  of the tray (nearest item on screen in that direction); Home/End jump to first/last
  tile; Escape in the tray returns to the open tile; Escape on the open tile closes it.
- **Screen readers:** tiles are `aria-expanded` buttons; the tray is a named region;
  category and sort buttons use `aria-pressed`; a polite live region announces file
  counts and sort changes; file type is read out as hidden text next to each file name.
- **Visual details are as designed** (borders, 1px line weights, the curved "flare"
  where the open tile joins the tray). Please check with design before changing them.
