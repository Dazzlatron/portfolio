import React, { useLayoutEffect, useRef, useState } from 'react';
import type { FileType, IBrand, IBrandCategory, IBrandDocument } from '../../models/IBrand';
import styles from './BrandHub.module.scss';
import pdfIcon from '../../assets/icons/PDF.png';
import powerpointIcon from '../../assets/icons/Powerpoint.png';
import wordIcon from '../../assets/icons/Word.png';
import excelIcon from '../../assets/icons/Excel.png';
import imageIcon from '../../assets/icons/image.png';
import videoIcon from '../../assets/icons/video.svg';
import folderIcon from '../../assets/icons/folder.png';
import zipIcon from '../../assets/icons/compressed-file.png';
import analyticsIcon from '../../assets/icons/trends.png';
import sharepointIcon from '../../assets/icons/Sharepoint.png';

// SharePoint file type icon for each kind of document.
// Anything unrecognised falls back to the SharePoint icon.
const FILE_ICONS: Record<FileType, string> = {
  pdf: pdfIcon,
  ppt: powerpointIcon,
  doc: wordIcon,
  xls: excelIcon,
  image: imageIcon,
  video: videoIcon,
  zip: zipIcon,
  analytics: analyticsIcon,
  folder: folderIcon,
  other: sharepointIcon,
};

// Heading levels the widget may start at. 6 is the deepest HTML heading,
// and the widget uses two levels, so it can start at 5 at most.
type HeadingLevel = 2 | 3 | 4 | 5;

// What a screen reader says for each file type. The icon shows the type visually,
// but it is hidden from screen readers (alt=""), so the type is added as hidden text.
const FILE_TYPE_LABELS: Record<FileType, string> = {
  pdf: 'PDF',
  ppt: 'PowerPoint',
  doc: 'Word document',
  xls: 'Excel spreadsheet',
  image: 'Image',
  video: 'Video',
  zip: 'ZIP file',
  analytics: 'Analytics report',
  folder: 'Folder',
  other: 'File',
};

export interface IBrandHubProps {
  brands: IBrand[];
  defaultBrandId?: string;
  // Level of the widget's top heading (the open brand's name). The category
  // heading is one level below. Defaults to 3, to sit under a SharePoint
  // web part title, which is level 2. Change it if the page has a different outline.
  headingLevel?: HeadingLevel;
}

// Three layouts, chosen from the width of the widget itself (not the screen).
// A SharePoint web part can sit in a narrow column on a wide monitor.
type Layout = 'compact' | 'medium' | 'wide';

// Record<Layout, number> means: an object with exactly one number for each layout
const COLUMNS: Record<Layout, number> = {
  compact: 2, // mobile: 2 brands per row, cards stacked
  medium: 3, // small screens: 3 per row, tray unchanged
  wide: 4, // full design
};

const MEDIUM_MIN_WIDTH = 480; // below this: compact
const WIDE_MIN_WIDTH = 720; // from this: wide

const layoutForWidth = (width: number): Layout =>
  width < MEDIUM_MIN_WIDTH ? 'compact' : width < WIDE_MIN_WIDTH ? 'medium' : 'wide';

// The only three sort options allowed
type SortKey = 'name' | 'newest' | 'type';

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: 'name', label: 'Name' },
  { key: 'newest', label: 'Newest' },
  { key: 'type', label: 'Type' },
];

const sortDocuments = (
  docs: IBrandDocument[],
  sortKey: SortKey
): IBrandDocument[] => {
  const copy = [...docs]; // sort() changes the array it is called on, so copy first
  switch (sortKey) {
    case 'name':
      return copy.sort((a, b) => a.name.localeCompare(b.name));
    case 'newest':
      return copy.sort(
        (a, b) => new Date(b.modified).getTime() - new Date(a.modified).getTime()
      );
    case 'type':
      return copy.sort(
        (a, b) => a.fileType.localeCompare(b.fileType) || a.name.localeCompare(b.name)
      );
  }
};

const formatSize = (bytes?: number): string => {
  if (bytes === undefined) return '';
  return bytes >= 1000000
    ? `${(bytes / 1000000).toFixed(1)}MB`
    : `${Math.round(bytes / 1000)}KB`;
};

// ---------------------------------------------------------------
// Arrow keys inside the tray: move to the nearest item on screen in that direction.
// It measures where things really are, so it works the same in every layout
// (cards side by side or stacked, files in two columns or one).
// ---------------------------------------------------------------
type Direction = 'up' | 'down' | 'left' | 'right';

const ARROW_DIRECTIONS: Record<string, Direction> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
};

// Everything in the tray you can focus: category cards, sort buttons and files
const TRAY_FOCUSABLE = 'button, a[href]';

const findNearest = (
  from: DOMRect,
  direction: Direction,
  candidates: HTMLElement[]
): HTMLElement | undefined => {
  const centreX = (r: DOMRect): number => r.left + r.width / 2;
  const centreY = (r: DOMRect): number => r.top + r.height / 2;
  const TOLERANCE = 1; // borders overlap by 1px in places, so allow for it

  let best: HTMLElement | undefined;
  let bestScore = Infinity;

  for (const el of candidates) {
    const r = el.getBoundingClientRect();
    let gap: number; // how far away in the direction of travel
    let drift: number; // how far off to the side

    if (direction === 'up' || direction === 'down') {
      gap = direction === 'down' ? r.top - from.bottom : from.top - r.bottom;
      drift = Math.abs(centreX(r) - centreX(from));
    } else {
      // Left and right only move within the same row
      const sameRow = r.bottom > from.top + TOLERANCE && r.top < from.bottom - TOLERANCE;
      if (!sameRow) continue;
      gap = direction === 'right' ? r.left - from.right : from.left - r.right;
      drift = Math.abs(centreY(r) - centreY(from));
    }

    if (gap < -TOLERANCE) continue; // it is behind us, not ahead

    // Being off to the side counts double, so "straight ahead" wins over "nearer but diagonal"
    const score = gap + drift * 2;
    if (score < bestScore) {
      bestScore = score;
      best = el;
    }
  }

  return best;
};

// Small "open in a new tab" icon for link cards
const ExternalIcon: React.FC = () => (
  <svg
    className={styles.externalIcon}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M18 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5" />
    <path d="M15 3h6v6" />
    <path d="M10 14L21 3" />
  </svg>
);

// The logo inside a tile. Falls back to the brand name if there is no logo,
// or if the image fails to load (a broken link would otherwise show an empty tile).
const BrandLogo: React.FC<{ brand: IBrand }> = ({ brand }) => {
  const [failed, setFailed] = useState<boolean>(false);

  if (!brand.logoUrl || failed) {
    return <span className={styles.brandName}>{brand.name}</span>;
  }

  return (
    <img
      className={styles.brandLogo}
      src={brand.logoUrl}
      alt={brand.name}
      onError={() => setFailed(true)}
    />
  );
};

// Counts widgets on the page, so each one gets its own id prefix.
// SharePoint can put this web part on a page more than once, and ids must be unique.
// (React 18 has useId for this; React 17 does not.)
let instanceCount = 0;

const BrandHub: React.FC<IBrandHubProps> = ({
  brands,
  defaultBrandId,
  headingLevel = 3,
}) => {
  // Turn the numbers into tag names, e.g. 'h3' and 'h4'. React accepts a tag name
  // in a variable as long as the variable starts with a capital letter.
  const BrandHeading = `h${headingLevel}` as 'h2';
  const CategoryHeading = `h${headingLevel + 1}` as 'h3';

  // The initialiser function runs once, on the first render, so the prefix never changes
  const [idPrefix] = useState<string>(() => `brandhub-${++instanceCount}`);
  const tileId = (brandId: string): string => `${idPrefix}-tile-${brandId}`;
  const panelId = `${idPrefix}-panel`;
  const sortLabelId = `${idPrefix}-sort-label`;

  // Text for the hidden status message that screen readers read out when the
  // file list changes, e.g. "Brand Guidelines: 12 files, sorted by name"
  const [announcement, setAnnouncement] = useState<string>('');

  // A ref points at a real element on the page. The <HTMLDivElement> says which kind.
  const rootRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<Layout>('wide');
  const columns = COLUMNS[layout];

  // Watch the widget's own width and pick a layout. useLayoutEffect runs before the
  // browser paints, so there is no flash of the wrong layout.
  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    setLayout(layoutForWidth(el.getBoundingClientRect().width));

    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver((entries) => {
      setLayout(layoutForWidth(entries[0].contentRect.width));
    });
    observer.observe(el);
    return () => observer.disconnect(); // clean up when the component goes away
  }, []);

  // What the user has clicked. Three possible values:
  //   undefined  they haven't clicked anything yet, so show the default brand
  //   null       they closed the open brand, so show no panel
  //   a string   the id of the brand they opened
  const [clickedBrandId, setClickedBrandId] = useState<string | null | undefined>(
    undefined
  );
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | undefined>(
    undefined
  );
  const [sortKey, setSortKey] = useState<SortKey>('name');

  // Is there more of the file list below what is visible? If so, it gets a fade
  // at the bottom edge. Checked after each change to the list, and on scroll.
  const fileListRef = useRef<HTMLUListElement>(null);
  const [moreBelow, setMoreBelow] = useState<boolean>(false);

  const checkMoreBelow = (): void => {
    const list = fileListRef.current;
    // 1px allowance: browsers can report fractions of a pixel when zoomed
    setMoreBelow(!!list && list.scrollTop + list.clientHeight < list.scrollHeight - 1);
  };

  // The brand shown: none if the user closed it, else the one they clicked,
  // else the default prop, else the first brand
  const selectedBrand: IBrand | undefined =
    clickedBrandId === null
      ? undefined
      : brands.find((b) => b.id === clickedBrandId) ??
        brands.find((b) => b.id === defaultBrandId) ??
        brands[0];

  const selectedCategory: IBrandCategory | undefined =
    selectedBrand?.categories.find((c) => c.id === selectedCategoryId);

  // Re-check the fade whenever the files shown, their order or the layout changes.
  // useLayoutEffect, so the fade is right before the browser paints.
  useLayoutEffect(checkMoreBelow, [selectedBrand?.id, selectedCategoryId, sortKey, layout]);

  // ---- Arrow key movement between tiles ("roving tabindex") ----
  // Only one tile is in the Tab order at a time (tabIndex 0); the rest have -1.
  // Tab enters the grid on that tile, and the arrow keys move between tiles.
  // The tile in the Tab order is the last one focused, else the open one, else the first.
  const tileRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const panelRef = useRef<HTMLDivElement>(null);
  const [focusedBrandId, setFocusedBrandId] = useState<string | undefined>(undefined);

  const focusedIndex = brands.findIndex((b) => b.id === focusedBrandId);
  const tabStopIndex =
    focusedIndex !== -1
      ? focusedIndex
      : Math.max(0, brands.findIndex((b) => b.id === selectedBrand?.id));

  const handleTileKeyDown = (event: React.KeyboardEvent, index: number): void => {
    const last = brands.length - 1;
    let target: number | undefined;

    switch (event.key) {
      case 'ArrowRight':
        target = Math.min(index + 1, last);
        break;
      case 'ArrowLeft':
        target = Math.max(index - 1, 0);
        break;
      case 'ArrowDown': {
        // From the open brand's row, go down into the tray, which sits right below it.
        // (Skipped if the tray has nothing to focus, e.g. a brand with no categories.)
        const selectedIndex = brands.findIndex((b) => b.id === selectedBrand?.id);
        const inOpenRow =
          selectedIndex !== -1 &&
          Math.floor(index / columns) === Math.floor(selectedIndex / columns);
        // Lands on whatever in the tray is nearest below this tile
        const below =
          inOpenRow && panelRef.current
            ? findNearest(
                event.currentTarget.getBoundingClientRect(),
                'down',
                Array.from(panelRef.current.querySelectorAll<HTMLElement>(TRAY_FOCUSABLE))
              )
            : undefined;
        if (below) {
          event.preventDefault();
          below.focus();
          return;
        }

        // Otherwise one row down. From the row above a short last row, go to its last tile.
        // From the last row itself, stay put.
        if (index + columns <= last) target = index + columns;
        else if (Math.floor(index / columns) < Math.floor(last / columns)) target = last;
        else target = index;
        break;
      }
      case 'ArrowUp': {
        // From the row just below the tray, go up into the tray, which sits between
        const selectedIndex = brands.findIndex((b) => b.id === selectedBrand?.id);
        const belowOpenRow =
          selectedIndex !== -1 &&
          Math.floor(index / columns) === Math.floor(selectedIndex / columns) + 1;
        const above =
          belowOpenRow && panelRef.current
            ? findNearest(
                event.currentTarget.getBoundingClientRect(),
                'up',
                Array.from(panelRef.current.querySelectorAll<HTMLElement>(TRAY_FOCUSABLE))
              )
            : undefined;
        if (above) {
          event.preventDefault();
          above.focus();
          return;
        }

        // Otherwise one row up
        target = index - columns >= 0 ? index - columns : index;
        break;
      }
      case 'Escape':
        // Escape on the open brand's tile closes it. Focus stays on the tile, and the
        // screen reader hears "collapsed". On any other tile, Escape does nothing.
        if (brands[index].id === selectedBrand?.id) {
          event.preventDefault();
          handleBrandClick(brands[index].id);
        }
        return;
      case 'Home':
        target = 0;
        break;
      case 'End':
        target = last;
        break;
      default:
        return; // any other key (Tab, Enter, Space...) behaves as normal
    }

    event.preventDefault(); // stop the arrow keys also scrolling the page
    tileRefs.current[target]?.focus();
  };

  // Arrow keys anywhere in the tray. One handler on the tray itself catches key presses
  // from every card, sort button and file inside it.
  const handlePanelKeyDown = (event: React.KeyboardEvent<HTMLDivElement>): void => {
    const current = event.target as HTMLElement;
    if (!current.matches(TRAY_FOCUSABLE)) return;

    const selectedIndex = brands.findIndex((b) => b.id === selectedBrand?.id);
    const openTile = tileRefs.current[selectedIndex];

    // Escape anywhere in the tray: back up to the open brand's tile.
    // (Escape again there closes the brand.)
    if (event.key === 'Escape') {
      if (openTile) {
        event.preventDefault();
        openTile.focus();
      }
      return;
    }

    const direction = ARROW_DIRECTIONS[event.key];
    if (!direction) return;

    const from = current.getBoundingClientRect();
    const candidates = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>(TRAY_FOCUSABLE)
    ).filter((el) => el !== current);
    const next = findNearest(from, direction, candidates);

    // Nothing further that way inside the tray:
    //   up    back to the open brand's tile, above the tray
    //   down  the nearest tile in the row below the tray, if there is one
    const allTiles = tileRefs.current.filter((t): t is HTMLButtonElement => t !== null);
    const target =
      next ??
      (direction === 'up' ? openTile : undefined) ??
      (direction === 'down' ? findNearest(from, 'down', allTiles) : undefined);

    if (target) {
      event.preventDefault(); // stop the arrow also scrolling the page or file list
      target.focus(); // focusing a file scrolls it into view in the file list
    }
  };

  // Clicking the open brand closes it. Clicking any other brand opens that one.
  const handleBrandClick = (brandId: string): void => {
    setClickedBrandId(brandId === selectedBrand?.id ? null : brandId);
    setSelectedCategoryId(undefined); // reset when switching or closing
    // Clear the old message. A screen reader only speaks when the text changes, so a
    // stale message would stop the same one being spoken again later.
    // (Opening and closing is already announced, as "expanded" and "collapsed".)
    setAnnouncement('');
  };

  const sortLabel = (key: SortKey): string =>
    (SORT_OPTIONS.find((o) => o.key === key)?.label ?? '').toLowerCase();

  const handleCategoryClick = (category: IBrandCategory): void => {
    setSelectedCategoryId(category.id);
    if (category.kind !== 'documents') return;

    const count = category.documents.length;
    setAnnouncement(
      count === 0
        ? `${category.label}: no files yet`
        : `${category.label}: ${count} ${count === 1 ? 'file' : 'files'}, sorted by ${sortLabel(sortKey)}`
    );
  };

  const handleSortClick = (key: SortKey): void => {
    setSortKey(key);
    setAnnouncement(`Sorted by ${sortLabel(key)}`);
  };

  // Which tile should the panel sit after? The last tile in the selected tile's row.
  // Example with 4 columns: tile at index 5 is in row 1, so the panel goes after index 7.
  // With 2 or 3 columns the same sum gives a different row, so the panel moves with the layout.
  const selectedIndex = brands.findIndex((b) => b.id === selectedBrand?.id);
  const panelAfterIndex =
    selectedIndex === -1
      ? -1
      : Math.min((Math.floor(selectedIndex / columns) + 1) * columns, brands.length) - 1;

  // Does the open tile touch the left or right edge of the widget? That only happens in a
  // full row. A short last row is centred, so its tiles sit away from the edges.
  // Where it touches an edge the tile and the tray share one straight side, so there is
  // no corner to curve there. Everywhere else the join gets a curved flare.
  const rowStart = selectedIndex === -1 ? 0 : Math.floor(selectedIndex / columns) * columns;
  const rowIsFull = rowStart + columns <= brands.length;
  const atLeftEdge = rowIsFull && selectedIndex === rowStart;
  const atRightEdge = rowIsFull && selectedIndex === rowStart + columns - 1;

  // Join class names, skipping any that are false.
  // The (string | false)[] type says: an array of strings and/or false.
  const cx = (...names: (string | false)[]): string => names.filter(Boolean).join(' ');

  const renderPanel = (brand: IBrand): JSX.Element => (
    // role="region" plus aria-labelledby makes this a named landmark ("CoStar, region")
    // that screen reader users can jump to. Its name comes from the tile that opened it.
    <div
      ref={panelRef}
      onKeyDown={handlePanelKeyDown}
      id={panelId}
      role="region"
      aria-labelledby={tileId(brand.id)}
      // Sits just after the row's last tile on screen. See the brand grid below for why.
      style={{ order: panelAfterIndex * 2 + 1 }}
      className={cx(
        styles.panel,
        atLeftEdge && styles.panelSquareLeft,
        atRightEdge && styles.panelSquareRight
      )}
      key={`${brand.id}-panel`}
    >
      {/* Hidden from sight (the open tile already shows which brand this is), but
          lets screen reader users jump here with their "next heading" key */}
      <BrandHeading className={styles.visuallyHidden}>{brand.name} resources</BrandHeading>

      {brand.categories.length === 0 && (
        <p className={styles.emptyMessage}>No resources yet for {brand.name}.</p>
      )}

      {brand.categories.length > 0 && (
        <div className={styles.categories}>
          {brand.categories.map((category) => {
            const text = (
              <span className={styles.categoryText}>
                <span className={styles.categoryTitle}>{category.label}</span>
                {category.description && (
                  <span className={styles.categoryDescription}>
                    {category.description}
                  </span>
                )}
              </span>
            );

            if (category.kind === 'link') {
              // TypeScript knows category.url exists here
              return (
                <a
                  key={category.id}
                  className={styles.categoryCard}
                  href={category.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {text}
                  <ExternalIcon />
                  <span className={styles.visuallyHidden}>(opens in a new tab)</span>
                </a>
              );
            }

            return (
              <button
                key={category.id}
                type="button"
                className={styles.categoryCard}
                onClick={() => handleCategoryClick(category)}
                aria-pressed={selectedCategoryId === category.id}
              >
                {text}
              </button>
            );
          })}
        </div>
      )}

      {selectedCategory && selectedCategory.kind === 'documents' && (
        <div className={styles.documents}>
          <div className={styles.toolbar}>
            {/* The trail is for sighted users. Screen readers skip it (they are already
                inside the brand's region) and hear only the heading: "Brand Guidelines,
                heading level 4" rather than "Get to work slash CoStar slash..." */}
            <div className={styles.breadcrumb}>
              <span aria-hidden="true">Get to work / {brand.name} / </span>
              <CategoryHeading className={styles.breadcrumbCurrent}>
                {selectedCategory.label}
              </CategoryHeading>
            </div>

            {selectedCategory.documents.length > 0 && (
              <div className={styles.sort}>
                <span id={sortLabelId}>Sort</span>
                {/* A labelled group: screen readers say "Sort, group" on the way in,
                    so "Name, toggle button, pressed" has its context */}
                <div className={styles.sortGroup} role="group" aria-labelledby={sortLabelId}>
                  {SORT_OPTIONS.map((option) => (
                    <button
                      key={option.key}
                      type="button"
                      className={styles.sortButton}
                      onClick={() => handleSortClick(option.key)}
                      aria-pressed={sortKey === option.key}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {selectedCategory.documents.length === 0 ? (
            <p className={styles.emptyMessage}>No files in this category yet.</p>
          ) : (
            <ul
              ref={fileListRef}
              onScroll={checkMoreBelow}
              className={cx(styles.fileList, moreBelow && styles.fileListMore)}
            >
              {sortDocuments(selectedCategory.documents, sortKey).map((doc) => (
                <li key={doc.id}>
                  <a className={styles.file} href={doc.url}>
                    <img
                      className={styles.fileIcon}
                      src={FILE_ICONS[doc.fileType] ?? sharepointIcon}
                      alt=""
                    />
                    {/* title shows the full name on mouse hover when it is cut off with "…" */}
                    <span className={styles.fileName} title={doc.name}>
                      {doc.name}
                    </span>
                    {/* Read as "Q3 Deck, PowerPoint, 2.4MB". The commas make a short pause. */}
                    <span className={styles.visuallyHidden}>
                      , {FILE_TYPE_LABELS[doc.fileType] ?? FILE_TYPE_LABELS.other},
                    </span>
                    <span className={styles.fileSize}>{formatSize(doc.sizeBytes)}</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div
      ref={rootRef}
      // One class per layout: .compact, .medium or .wide (see the bottom of the
      // stylesheet). An empty block like .wide is left out of the compiled CSS, so its
      // class is undefined until it has rules; cx() skips it.
      className={cx(styles.brandHub, styles[layout])}
      // Hand the column count to the stylesheet as a CSS variable.
      // TypeScript doesn't know custom properties, hence the cast.
      style={{ '--columns': columns } as React.CSSProperties}
    >
      {/* The root div always renders, even with no brands, so the width
          observer is attached before data arrives from SharePoint */}
      {brands.length === 0 && (
        <p className={styles.emptyMessage}>No brands available.</p>
      )}

      {/* Live region: screen readers read out any change to this text, without
          moving focus. It must already be on the page before the text changes,
          so it always renders, and sits outside the panel (which is rebuilt per brand). */}
      <div className={styles.visuallyHidden} role="status" aria-live="polite">
        {announcement}
      </div>

      {/* Reading order vs screen order.
          In the HTML, the panel comes straight after the tile that opened it, so the
          Tab key and screen readers go: CoStar, CoStar's panel, LoopNet...
          On screen, the panel must sit below the whole row. CSS `order` does that:
          tiles get even numbers (0, 2, 4...) and the panel gets the odd number just
          after the row's last tile. Flexbox draws items by `order`, not by HTML position. */}
      {/* role="group" with a label: screen readers announce "Brands, group" on entry */}
      <div className={styles.brandGrid} role="group" aria-label="Brands">
        {brands.map((brand, index) => {
          const isSelected = selectedBrand?.id === brand.id;

          return (
            <React.Fragment key={brand.id}>
              <button
                id={tileId(brand.id)}
                ref={(el) => {
                  tileRefs.current[index] = el;
                }}
                tabIndex={index === tabStopIndex ? 0 : -1}
                onKeyDown={(event) => handleTileKeyDown(event, index)}
                onFocus={() => setFocusedBrandId(brand.id)}
                type="button"
                className={cx(
                  styles.brandTile,
                  isSelected && !atLeftEdge && styles.flareLeft,
                  isSelected && !atRightEdge && styles.flareRight
                )}
                onClick={() => handleBrandClick(brand.id)}
                aria-expanded={isSelected}
                // Points at the panel this tile opened. Only the open tile gets it,
                // because the other tiles' panels are not on the page.
                aria-controls={isSelected ? panelId : undefined}
                data-brand={brand.id} // lets the stylesheet target one brand
                style={{ order: index * 2 }}
              >
                <BrandLogo key={brand.logoUrl} brand={brand} />
              </button>

              {isSelected && renderPanel(brand)}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export default BrandHub;