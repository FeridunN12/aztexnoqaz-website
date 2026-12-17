# AzTexnoQaz Business Platform

AzTexnoQaz is a multilingual industrial product catalogue, official monthly
inventory import workflow, quotation system, and staff operations workspace.
The public website contains no generative AI features and does not display
invented inventory, prices, customer figures, or performance statistics.

Production: [https://aztexnogaz.com](https://aztexnogaz.com)

Demo: [AzTexnoQaz | OpenAI Build Week Demo](https://youtu.be/ukhGKmaBr0g)

## OpenAI Build Week

AzTexnoQaz is entered in the **Work and Productivity** track. During Build
Week, the existing catalogue was substantially extended into a practical
operations platform with a secure staff workspace, validated monthly inventory
imports, persistent workbook-to-product mappings, quotation records,
availability rules, audit history, responsive administration, and a
five-language product editor.

Codex and GPT-5.6 were used throughout implementation to inspect the existing
system, generate and modify code under the project owner's direction, analyze
the supplied workbook structure, design defensive validation, write database
migrations and regression tests, diagnose production failures, review browser
behavior, and iterate on the deployed experience. The project owner directed,
tested, and reviewed the resulting work across several Codex tasks.

- Public repository: [github.com/FeridunN12/aztexnoqaz-website](https://github.com/FeridunN12/aztexnoqaz-website)
- Production deployment: [aztexnogaz.com](https://aztexnogaz.com)
- Public demo: [youtu.be/ukhGKmaBr0g](https://youtu.be/ukhGKmaBr0g)
- Submission checkpoint: `f2edd50`
- Primary Codex task: `019f4756-9cf8-7981-b909-06b854a6f278`

The confidential original inventory workbook, credentials, private database
contents, and customer information are not included. The demo uses the
sanitized fixture in `tests/fixtures/sanitized-inventory.xlsx`.

## Architecture

- Static public UI: `index.html`, `styles.css`, `i18n.js`, `script.js`
- Staff workspace: `admin.html`, `admin.css`, `admin.js`
- Cloudflare Pages Functions: `functions/`
- Cloudflare D1 database and migrations: `migrations/`
- Default catalogue seed: `data/products.json`
- Sanitized inventory fixture and tests: `tests/`
- Product images and approved brand assets: `assets/`

There is no frontend build step. Product edits, quotation requests, user
access, mappings, and inventory are stored in D1 and update without a code
deployment.

## Frontend maintenance

The public page shows the first six items, with the full catalogue available
through View all, search or filters. Product links use the complete dataset.
The default product images stay in place for editing and detail views. Add a
matching WebP under `assets/catalogue/` for each seed JPEG or PNG. Also provide
a full-size WebP alongside each PNG. Uploaded `/media/` URLs pass through
unchanged. Run `npm test` to check the image variants.

The Our Tools link opens Featured equipment. All six original GLBs retain
the film geometry and printed artwork. The viewer keeps the exterior in the
same scene while opening, closing and reversing. The first three studies
supply selected internal parts on demand. The other three interiors use
illustrative geometry. All internal views are conceptual.

The material ranges in `gallery/partitions.js` refer to the current indexed
triangles in the film GLBs. They split complete connected components into
rigid assemblies without copying the original vertex buffers. Recalculate
those ranges and check the pivots if the film geometry is ever re-exported.
`gallery/assemblies.js` articulates the supplied exterior, hinges and sections.
Keep its imports versioned alongside `gallery/product-studio.js`. Run the tests
and inspect intermediate frames in both directions on desktop and phone.
See [the production export](https://github.com/FeridunN12/aztexnoqaz-website/blob/studio/refinery-production/production/GALLERY.md)
for geometry and texture generation.

Keep the module URL in `hero-3d.js`
versioned with the scripts in `index.html`. Use the chapter buttons, timeline
or optional scroll mode to change products. Drag or use arrow keys to rotate,
use + and - to zoom, then drag or use the arrows to pan. Home resets the view.
Escape closes the enlarged view.

Reduced motion, `?motion=static` and unavailable WebGL use matching stills.
The current stills and thumbnails live beside the new GLBs in
`assets/3d/gallery/`. Keep the older URLs available to visitors with open tabs.
When changing the models or lighting, refresh `chapter-*.webp` and
`thumb-*.webp` from the transparent canvas at progress `index / 6` (zero-based).
Use the first twelve hex digits of each thumbnail's SHA-256 digest as its
`data-thumb` query version in `index.html`. The test suite checks the URLs.
Render `opening-*.webp` at `(index + 0.61) / 6` for all six products
after animation and buffer resizing settle. Keep the original interior files for cached pages. Use `?frame=0` to load the gallery directly. The public source notes in
`3d-evidence-ledger.md` distinguish the conceptual interiors, exterior studies
and manufacturer STEP reference.

IBM Plex Sans, IBM Plex Mono and Noto Sans Georgian are served from `assets/fonts/plex.css`. The previous Manrope URLs remain available for cached pages. The local
Lucide subset in `vendor/lucide/` contains the icons used in both interfaces.
Keep the accompanying licenses. Bump the versioned public and staff CSS and
JavaScript URLs together when changing them.

## Presentation and publishing

- `system.css` supplies the shared colour palette, type families, motion, keyboard
  focus, spacing and media frame. Use the same version suffix on both HTML
  entry points, their first-party assets and the studio import in `hero-3d.js`.
  Use a new filename if replacing a cached image under `assets/`.
- The homepage keeps the unblurred refinery video with its compact source,
  sound, pause button and reduced-motion poster. Keep equipment overlays off
  the film. The gallery link and product inspection buttons lead to the
  interactive equipment. Only associate exact model matches with products.
- `equipment-media.js` shares image sizing and error handling between the staff
  workspace, product editor and public site. The preview uses the same File
  that is submitted to D1. Replacing a photo gives it a new media key.
  The editor can disable removal of empty edges. Only transparent pixels or
  solid white border pixels can be removed. Non-centred positioning uses
  transparent padding. Avoid cropping technical parts to fill a frame.
- Product images use contain. The technical support scene and application
  index are editorial images and use their own responsive focal points.
  Retain product photographs and review any low-resolution warning before
  publishing. Existing uploaded artwork is never destructively reprocessed.
- Enter one specification or application per line. Commas within a measurement
  remain part of that line. Separate tags with commas. Blank lines, bullet
  lists and short bold headings are supported in descriptions as plain text.
  Cards limit summary length. Product views retain the complete description.
- Check every translation tab. If a historical translation contains an
  unresolved protection code, the corresponding source line is used until
  corrected. Manually check model numbers, units and decimal separators.
  Do not treat a conceptual 3D interior as a service drawing.
- `data/catalogue-imports.js` formats four damaged imports for the site and
  the editor, keyed by product ID and the original update timestamp. A later
  edit takes precedence. Remove the corresponding entry once corrected rows
  have been republished. Keep regular updates in the product editor.
- Run `npm test` and verify the site with Pages Functions and an isolated D1
  database. Use the sanitized workbook only in that environment. Check
  share URLs, staff permissions, a multi-item quote, new/edit/delete,
  portrait, landscape, alpha and missing images, both model backgrounds,
  touch and keyboard control, slow downloads and static mode in all languages.
  Production checks should be read-only unless actual business writes are intended.

## Local Setup

Prerequisites are Node.js, Wrangler, Python 3, and a local D1 database.

```bash
npx wrangler d1 migrations apply DB --local
npx wrangler pages dev . --port 8792
```

Open `http://127.0.0.1:8792`. Run regression checks with:

```bash
npm test
```

## Cloudflare Configuration

Configure the Pages project with:

- Framework preset: `None`
- Production branch: `main`
- Build command: empty
- Build output directory: `/`
- D1 binding: `DB`
- `AUTH_PEPPER`: private random value of at least 32 characters
- `INITIAL_EDITOR_PASSWORD`: optional one-time bootstrap secret for initial
  owner records that do not yet have a password verifier

Apply D1 migrations before relying on new production features:

```bash
npx wrangler d1 migrations apply DB --remote
```

Never commit secrets, private workbook links, service-account credentials, or
database exports. Cloudflare Pages deploys pushes to `main` through the
existing GitHub integration.

## Authentication And Roles

Passwords are stored as salted PBKDF2-derived verifiers, optionally protected
with `AUTH_PEPPER`. Sessions use revocable, `HttpOnly`, `Secure`,
`SameSite=Strict` cookies. Login attempts are rate limited and state-changing
admin routes enforce same-origin requests.

Supported platform roles:

| Role | Access |
| --- | --- |
| Administrator | Products, inventory, quotations, users, and all workspace data |
| Product editor | Product and translation management |
| Sales | Quotation records and status workflow |
| Inventory manager | Imports, mappings, inventory, connectors, and rollback |
| Viewer | Read-only operational overview and inventory |

Legacy owner accounts receive the administrator role so existing access is not
silently removed. Removing the final administrator is blocked.

## Official Workbook Requirements

The importer was verified against the supplied July inventory report. It
detects these real headers instead of assuming fixed English names:

| Meaning | Confirmed workbook header | Confirmed column |
| --- | --- | --- |
| Product name | `Malların Adı` | C |
| Product code | `Malların Kodu` | D |
| Final warehouse quantity | `Son Anbar Qalığı Miqdarı` | AO |

Only product name, product code, final quantity, row identity, and validation
metadata are retained. Cost, warehouse value, accounting calculations, and all
other financial columns are ignored. The uploaded file itself is parsed in
memory and is not retained.

Workbook safety limits include:

- `.xlsx` extension and ZIP signature validation
- 5 MB upload limit
- 5,000 inventory-row limit
- 250 ZIP-entry limit
- 24 MB total uncompressed-entry limit
- ZIP expansion-ratio checks
- Required OOXML structure checks
- No formula execution
- Parsing-time guard

The original company workbook is confidential and is not in this repository.
`tests/fixtures/sanitized-inventory.xlsx` uses fake products with the same
required column positions.

## Manual Monthly Import

The currently operational update mode is secure manual upload:

1. Sign in at `/admin.html` as an administrator or inventory manager.
2. Open **Inventory imports**.
3. Choose the new official `.xlsx` report.
4. Confirm report month and year and optionally add an internal note.
5. Select **Validate and preview**.
6. Review invalid, unmatched, ambiguous, duplicate-code, missing-code, changed,
   unchanged, and missing-product counts.
7. Map valid rows, clear an incorrect saved mapping, or permanently exclude a
   source row.
8. Download the sanitized review CSV when errors need offline review.
9. Apply only after ambiguous rows are resolved and at least one row is mapped.
10. Review the inventory panel and authorized dashboard totals.

Applying an import uses one D1 batch transaction. The previous inventory is
captured in a snapshot first. A failed transaction preserves the last valid
inventory. Only the latest applied import can be rolled back, which prevents
history from being restored out of order.

## Product Matching

Workbook rows are matched in this order:

1. Confirmed saved source-row mapping
2. Unique internal product ID
3. Unique SKU
4. Previously confirmed workbook product code
5. Exact normalized model
6. Exact normalized product name
7. Manual review

Uncertain matches are never accepted with fuzzy matching. Multiple workbook
rows may be linked to one product only through confirmed mappings; their source
rows remain individually auditable before quantities are combined.

## Inventory Rules

The central `product_inventory` record drives staff inventory tables, import
review, authorized dashboard counts, and internal quotation context. The public
catalogue and product API expose product content only; they do not return stock
quantities, availability states, workbook mappings, or inventory report dates.
Inventory endpoints and inventory-specific dashboard details require the
`inventory` permission, currently assigned to administrators and inventory
managers. Product editors and sales staff receive no inventory data.

- Quantity greater than zero: **In stock**
- Quantity equal to zero: **Out of stock**
- Quantity at or below a configured threshold: **Low stock**
- Missing mapping or missing row: **Contact for availability**
- No successful report: **Inventory information unavailable**

No low-stock threshold is invented. Authorized inventory staff can configure a
threshold and a documented internal availability override with an optional
expiration. Exact quantity is never published. Inventory status and report
history stay inside the signed-in staff workspace.

The site never calls a local attachment real-time inventory.

## Connected Workbook Interface

Manual import works now. The connector endpoint reports an honest
`not_configured` state until a real private source and credentials are supplied.
The same parser, validation, mapping, preview, confirmation, snapshot, and
rollback pipeline is designed for future OneDrive, SharePoint, Google Drive,
Google Sheets, accounting-system, or company-API adapters.

Activating automatic synchronization requires:

- A stable private file or API identifier
- An approved authentication method and server-side credentials
- Source metadata such as ETag, version ID, modified time, or checksum
- A Cloudflare scheduled Worker or equivalent daily scheduler
- Tested download, retry, and alert behavior

Only after that connection is configured and tested should the public wording
change to:

> Stock synchronized from the connected official inventory workbook.

A local file cannot update itself. Automatic synchronization is not claimed or
simulated in the current deployment.

## Quotations

Visitors can submit one or more products, quantities, contact information, and
project requirements. D1 stores a unique `AZQ-YYYYMM-NNNNNN` reference, request
language, product lines, inventory status at submission, and activity history.
Staff can search requests and move them through:

`New`, `Under review`, `Information required`, `Preparing quotation`, `Quoted`,
`Accepted`, `Rejected`, `Completed`, and `Archived`.

Current inventory is shown beside the submission-time status. Website
availability never reserves stock; staff confirm availability and technical
suitability during quotation.

## Multilingual Catalogue

Public navigation and product content support Azerbaijani, English, Turkish,
Russian, and Georgian. The selected language is stored locally and represented
by the `lang` URL parameter so product links preserve the current page and
language. Product editors can review every language separately. Manual edits
are preserved; resetting translations explicitly regenerates the other
languages from the selected source language.

Machine-generated text remains editable and should be reviewed before final
company publication.

## Import History, Retention, And Backup

The system stores sanitized import metadata, source rows, mappings, result
counts, snapshots, actor, dates, hash, and failure summary. It does not store the
original workbook or private financial columns.

Recommended operations:

- Export D1 before schema migrations and before major catalogue changes.
- Retain encrypted company copies of official workbooks outside the public
  repository and public assets.
- Test snapshot rollback with the sanitized fixture after infrastructure
  changes.
- Review failed imports and stale-report warnings in the staff workspace.
- Rotate `AUTH_PEPPER` only with a planned password migration.

## Security And Reliability

- Server-side role checks on every private route
- Same-origin enforcement for authenticated writes
- Secure cookies and revocable sessions
- Login and public quotation rate limits
- Length, type, identifier, and MIME validation
- Product image magic-byte validation and client-side normalization
- Workbook ZIP-bomb and path-traversal checks
- Formula-safe sanitized CSV exports
- Transactional inventory application and rollback snapshots
- Optimistic product revision checks
- Idempotency keys for interrupted product saves
- Security headers, CSP, clickjacking protection, and admin no-index rules
- `/api/health` health endpoint
- Audit records for product, account, import, mapping, and quotation actions

## SEO And Accessibility

The public site provides canonical metadata, Open Graph metadata, Organization
structured data, alternate-language links, `robots.txt`, and `sitemap.xml`.
Product query URLs are shareable and update page metadata in the browser.
Admin, API, import, and account surfaces are excluded from indexing.

Semantic headings, labels, native dialogs, keyboard navigation, visible focus,
status regions, alt text, reduced-motion handling, and responsive tables are
included. The layouts are designed for desktop, laptop, tablet, iPhone, and
Android widths.

## Tests

`npm test` runs:

- Availability-rule regression tests
- Azerbaijani normalization tests
- Header detection for columns C, D, and AO
- Quantity parsing and zero-stock handling
- Missing code, invalid quantity, and duplicate-row detection
- Incomplete workbook rejection
- Image signature validation
- Five-language configuration validation
- Full migration and private-schema smoke checks

Production QA should additionally exercise login, authorization, image upload,
product editing, quotation submission/status changes, import preview,
confirmation, rollback, language switching, and desktop/mobile layouts.

## Three-Minute Demonstration

1. Open the public catalogue and search or filter products by category and brand.
2. Open and share a product; confirm its stock details are private.
3. Submit a multi-product quotation and note the generated reference.
4. Sign in to `/admin.html` and open **Inventory imports**.
5. Upload `tests/fixtures/sanitized-inventory.xlsx`.
6. Review mapped, unmatched, invalid, and warning rows without applying them.
7. Map a fake row, apply the import, and show dashboard/inventory updates.
8. Return to the public catalogue and confirm no stock details are exposed.
9. As an inventory-authorized staff member, open the saved quotation and compare
   submitted and current stock status, then change the workflow status.
10. Roll back the fake import and explain that production currently uses
    reviewed monthly uploads; automatic cloud sync awaits a real connector.

## Known Limitations

- The 3D gallery shows selected models from the broader catalogue. Three
  conceptual interiors illustrate component layouts. The BROEN exterior uses
  a manufacturer STEP reference. See [the source notes](3d-evidence-ledger.md)
  for model variants and limits of accuracy.
- The valve, technical specialist and refinery scenes are generated
  illustrations. They do not document AzTexnoQaz facilities or personnel.
  Catalogue records and manufacturer marks are supplied separately.
- No cloud workbook source or credentials are currently configured, so daily
  automatic synchronization is intentionally inactive.
- The public product experience uses shareable query URLs rather than
  server-rendered per-product routes.
- Quotation document attachments are not retained yet; customers should send
  approved documents through the listed company contact channels.
- Historical inventory charts appear only after genuine successful monthly
  imports exist. No sample business metrics are inserted.
- A future accounting connector must reuse the validated import pipeline and
  must never expose cost or warehouse-value fields publicly.
