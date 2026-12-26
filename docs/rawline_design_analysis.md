# RAWLINE Visual Redesign Analysis & Technical Mapping

This document provides a systematic design analysis of the **RAWLINE** reference video (`RAWLINE.mp4`), capturing observed layouts, typography hierarchy, color codes, spacing rules, and interaction patterns, directly mapped to the **FORME** MERN architecture.

---

## 1. Verified Timestamp Breakdown

| Timestamp | Page / Section | Observed Layout & Composition | Typography & Styling | Observed Colors | Observed Interactions | Corresponding Component in FORME |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **00:00 – 00:02** | Split Homepage Hero | Left panel (~70%): full-bleed fashion campaign with dark terracotta background, bottom-left heading lockup. Right panel (~30%): dark rail with vertical stacked cutout garments & solid red rectangular bottom CTA. | Eyebrow: small uppercase utility sans. Headline: huge condensed bold uppercase (`WEAR THE HYPE "RAW"`). CTA: bold uppercase sans (`SHOP NOW`). | BG: `#101010`<br>Text: `#F0EFDA`<br>Accent: `#FF1717`<br>Border: `#2C2C2C` | Edge-to-edge split view. Hover on right rail products links to detail pages. Solid red CTA triggers shop navigation. | `CampaignHero.tsx` |
| **00:02 – 00:07** | About Campaign Strip | Full-width dark moody editorial backdrop with centered typographic lockup and framed description. | Mixed title: Bold red uppercase `AB` + italic cream serif `us` + bold red `UT` (`ABOUT`). Body: compact cream uppercase. Button: outlined `VIEW MORE`. | Overlay: `#101010`/80<br>Title: `#FF1717`<br>Accent Serif: `#F0EFDA`<br>Button: 1px `#F0EFDA` | Parallax subtle drift on scroll. Outlined button hover inverts to solid cream. | `AboutStrip.tsx` |
| **00:07 – 00:15** | Seasonal Sale Grid | 4-column dense square product card grid. Thin 1px charcoal borders. Tight card gaps. Red percentage badges on top-right. Wishlist heart on top-left. | Title: Italic cream `seasonal` + bold red `SALE`. Product title: bold condensed uppercase. Price: bold cream left, crossed-out muted right. | Card BG: `#151515`<br>Border: `#2C2C2C`<br>Red Badge: `#FF1717`<br>Price: `#F0EFDA`<br>Muted: `#A6A59A` | Hovering card turns product title from cream to vivid red (`#FF1717`). Subtle image scale. Wishlist heart toggles state. | `RawProductCard.tsx`, `SaleGrid.tsx` |
| **00:16 – 00:22** | Why the Brand (Benefits) | 4-column horizontal benefit strip with thin charcoal dividers. Minimalist typography-led trust points. | Heading: Italic cream `why` + bold red `FORME`. Benefit title: uppercase bold sans. Body: uppercase utility mono. | BG: `#101010`<br>Text: `#F0EFDA`<br>Dividers: `#2C2C2C` | Clean static layout with subtle hover glow on divider borders. | `BrandBenefits.tsx` |
| **00:22 – 00:27** | Categories Mosaic | 2-column asymmetric editorial image tiles with tight dark separations. Heading on top with right-aligned `SHOP ALL ↗`. | Title: Bold red `CATEGORIES`. Link: uppercase cream sans with diagonal arrow. Tile labels: bold uppercase overlay. | Accent: `#FF1717`<br>Text: `#F0EFDA`<br>Tile BG: `#151515` | Full-tile clickable link with smooth zoom on hover and text reveal. | `CategoryMosaic.tsx` |
| **00:27 – 00:33** | Full-Width Campaign | Full-viewport cinematic photo with centered brand watermark lockup and framed CTA button. | Watermark: huge cream condensed `FORME` overlaid with red script `clothing`. Button: `SHOP COLLECTION`. | BG: `#101010`<br>Watermark: `#F0EFDA`<br>Script: `#FF1717` | Subtle zoom-in on scroll. Button hover fills with red. | `EditorialCampaign.tsx` |
| **00:34 – 00:40** | Stores & Editorial Footer | Upper: Side-by-side store studio panels (`LONDON`, `NEW YORK`). Lower: Dense editorial footer with email signup, rectangular nav buttons, and social tags. | Store headings: bold cream uppercase + italic address. Footer links: rectangular bordered boxes (`ALL`, `DROPS`, `NEW`, `SALE`, `ABOUT`). | BG: `#101010`<br>Border: `#2C2C2C`<br>Active: `#FF1717` | Email input with red underline. Outlined nav buttons with hover inversion. | `EditorialFooter.tsx` |
| **00:40 – 00:50** | Floating Header & SHOP Dropdown | Compact rectangular dark navigation bar centered near top of viewport (~520px width, 48px height). Dropdown opens directly below trigger with thin vivid red border. | Nav links: bold uppercase sans (`SHOP v`, `DROPS`, `SALE` in red, `NEW`). Dropdown: 2 columns of uppercase category links, top `SHOP ALL` box. | Nav BG: `#101010`<br>Dropdown BG: `#151515`<br>Dropdown Border: `#FF1717`<br>Icons: `#F0EFDA` | Dropdown opens on click/hover with zero gap. Category hover turns text red. Cart/Search/Wishlist icons trigger right drawers. | `FloatingHeader.tsx`, `ShopDropdown.tsx` |
| **00:50 – 00:59** | Shop All Listing & Filters | Top header with mixed title (`shop ALL`). Filter controls with checkboxes for category, price tiers, sale, new arrivals. 4-column product grid below. | Title: Italic cream `shop` + bold red `ALL`. Filter labels: small uppercase utility text. Sort dropdown: rectangular trigger. | Canvas: `#101010`<br>Active Filter: `#FF1717`<br>Inactive: `#2C2C2C` | Filters update URL query params and trigger real MongoDB API search. Real-time count update. | `ShopPage.tsx`, `FilterDrawer.tsx` |
| **01:00 – 01:17** | Three-Column Product Details | Desktop 3-column split layout: Left (~28%): huge condensed product title & size chart table. Center (~42%): massive isolated garment cutout. Right (~30%): price, size buttons, stepper, solid red `ADD TO CART`, details. | Product name: huge condensed bold uppercase. Price: red bold. Size buttons: square boxes, active size solid red. Button: full-width red. | Canvas: `#101010`<br>Price & Button: `#FF1717`<br>Table borders: `#2C2C2C`<br>Text: `#F0EFDA` | Clicking size updates active red box. Stepper increments. Add to Cart adds item to MongoDB cart and opens Cart Drawer immediately. | `ProductDetailPage.tsx` |
| **01:13 – 01:20** | Right Cart Drawer | Fixed slide-out panel from right viewport (~400px width). Dimmed page backdrop. Cart items with square thumbnail, title, red price, stepper. Bottom: subtotal, outlined `VIEW CART`, solid red `CHECKOUT`. | Header: uppercase `YOUR CART` with red item count. Subtotal: bold cream left, red price right. Checkout: solid red. | Drawer BG: `#101010`<br>Border Left: `#2C2C2C`<br>Subtotal Price: `#FF1717`<br>CTA: `#FF1717` | Slide animation from right (`transform: translateX`). Quantity stepper recalculates server totals. Click checkout opens multi-step checkout. | `CartDrawer.tsx` |
| **01:20 – 01:40** | Search Drawer | Fixed slide-out panel matching cart. Search input with magnifying glass and close 'x'. Vertical search results list with thumbnails, red discount tags, titles, prices. | Input: cream uppercase. Result titles: bold condensed sans. Prices: red. | Drawer BG: `#101010`<br>Dividers: `#2C2C2C`<br>Highlight: `#FF1717` | Debounced query typing filters live MongoDB catalog. Escape / backdrop click closes drawer. | `SearchDrawer.tsx` |
| **01:43 – 01:48** | Wishlist Page | Mixed title: Italic cream `your` + bold red `WISHLIST`. Search input. 4-column grid or centered empty state with outlined `SHOP COLLECTION` CTA. | Title: `your WISHLIST`. Empty text: uppercase muted sans. Button: 1px cream outline. | Canvas: `#101010`<br>Title: `#FF1717` | Heart click removes item from wishlist with optimistic UI update. Outlined button links to `/shop`. | `WishlistPage.tsx` |

---

## 2. Refined Design Tokens

```css
:root {
  /* Canvas & Surfaces */
  --bg-canvas: #101010;
  --bg-surface: #151515;
  --bg-surface-hover: #1B1B1B;
  --bg-card: #151515;

  /* Accent & Interaction */
  --accent-red: #FF1717;
  --accent-red-hover: #DD1010;
  --accent-red-subtle: rgba(255, 23, 23, 0.12);

  /* Typography & Foreground */
  --text-cream: #F0EFDA;
  --text-muted: #A6A59A;
  --text-dim: #6E6D64;

  /* Borders & Dividers */
  --border-subtle: #2C2C2C;
  --border-strong: #48483F;
  --border-red: #FF1717;

  /* Proportions & Radii */
  --radius-none: 0px;
  --radius-xs: 2px;
}
```

---

## 3. Typography Architecture

1. **Display Sans (Headings, Product Titles)**:
   - Font: `Impact`, `'Bebas Neue'`, `'Oswald'`, `'Inter'`, sans-serif with `font-weight: 800` or `900`, `letter-spacing: -0.02em`, `text-transform: uppercase`, tight leading (`leading-tight` or `leading-none`).
2. **Editorial Serif (Expressive Words)**:
   - Font: `'Playfair Display'`, `'Cormorant Garamond'`, serif with `font-style: italic`, `font-weight: 400`, lowercase styling (e.g., *latest*, *seasonal*, *shop*, *your*, *why*).
3. **Utility Mono & Sans (Metadata, Nav, Labels)**:
   - Font: `'JetBrains Mono'`, `'Inter'`, monospace/sans with `font-size: 11px - 13px`, `letter-spacing: 0.1em`, `text-transform: uppercase`.

---

## 4. Architectural Component Mapping

1. **Header & Navigation**:
   - `FloatingHeader.tsx`: Centered floating pill/rectangle with brand symbol, `SHOP`, `DROPS`, `SALE` (red), `NEW`, search/wishlist/cart icons, and customer account trigger.
   - `ShopDropdown.tsx`: Two-column category popover with red border outline and `SHOP ALL` box.
2. **Hero & Homepage Sections**:
   - `CampaignHero.tsx`: Split 70/30 hero with fashion campaign left and vertical cutout product rail right with red `SHOP NOW` CTA.
   - `AboutStrip.tsx`: Full-bleed video/image background with mixed `AB*us*UT` lockup and outlined `VIEW MORE` CTA.
   - `LatestDropsSection.tsx`: *latest* `DROPS` with two-column editorial drop imagery.
   - `SaleGrid.tsx`: *seasonal* `SALE` with 4-column product grid and hover color change to `#FF1717`.
   - `BrandBenefits.tsx`: 4-column benefits strip with thin dividers.
   - `CategoryMosaic.tsx`: 2-column image mosaic.
   - `EditorialCampaign.tsx`: Full-width campaign banner with `FORME` + `clothing` lockup.
   - `EditorialFooter.tsx`: Dense streetwear footer with email subscribe, outlined nav boxes, and socials.
3. **Product Experience**:
   - `RawProductCard.tsx`: Dark square card, transparent cutout, red sale badge, hover title red transition, price in cream.
   - `ProductDetailPage.tsx`: 3-column desktop layout (Left: title + size chart; Center: large isolated garment; Right: red price, red active size buttons, solid red `ADD TO CART`).
4. **Drawers & Overlays**:
   - `CartDrawer.tsx`: Right slide-out drawer with real cart items, stepper, red checkout button.
   - `SearchDrawer.tsx`: Right slide-out drawer with live debounced search query results.
5. **Photo-Stack Loader**:
   - `PhotoStackLoader.tsx`: Preserved cinematic intro that expands into the left panel of the split hero!
