![Cute Vitae — Your résumé, your way](docs/branding/banner.svg)

# Cute Vitae

Build a résumé in your browser. Start with a blank page, pick a template or bring an existing draft. Edit the page and export a PDF for free, without an account or watermark.

**[Run locally](#run-locally)** · **[Import a résumé](#import-a-résumé)** · **[Export a PDF](#export-a-pdf)** · **[Run the tests](#run-the-tests)**

![The Cute Vitae editor with a selected experience entry and the fields for that job](docs/screenshots/studio.png)

## From draft to PDF

1. Choose **Start fresh**, **Import résumé** or **Browse templates**.
2. Select a section on the page to edit its fields. On a phone, tap **Done** to return to the canvas.
3. Add, reorder or remove entries. Use **Undo** to restore an edit. Change the template or accent without retyping the content.
4. Choose **Preview** to hide editing controls. Use **Export PDF** to see the final page breaks.

| Classic | Modern |
| --- | --- |
| A single column with ruled section headings | A serif name and section labels in a separate column |

Both layouts support profiles, summaries, work experience, education, projects, skills, certifications, languages, awards and custom sections.

![Three ways to begin a résumé in the local workspace](docs/screenshots/hub.png)

## Where your data lives

The app uses IndexedDB in the current browser. The status line confirms successful writes. A second tab that tries to overwrite newer work can save a separate copy. Delete a draft from the workspace using its trash button.

Drafts do not sync across browsers or devices. Clearing site data removes saved drafts. Private browsing may only retain drafts until the window closes. If storage is unavailable, export before leaving. V2 leaves the original builder’s data untouched.

## Import a résumé

Files are read locally. Choose a file up to 8 MB and review the extracted text before creating a new draft. The reader accepts up to 100,000 characters.

| Format | What to check |
| --- | --- |
| PDF | Up to 50 pages. Check the order of columns. Pages without selectable text are flagged for manual entry. |
| DOCX | Check headings and line breaks. Original styling is discarded. |
| TXT | Use UTF-8 with section headings on separate lines. |

The importer uses headings and line order. Multiple jobs under one heading may need separating. Paste missing text or repeat an Experience heading before each role. Scanned images require manual transcription.

## Export a PDF

Choose **Export PDF**, select **Save as PDF** in the browser print dialog and review the result. For the intended layout, choose A4, keep the scale at 100% and turn off browser headers and footers. Output can vary by browser and printer settings.

## Run locally

Use Node.js 24.3 or later in the Node 24 series and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The landing page is at `/` and the workspace is at `/builder`.

```sh
npm run build
npm run preview
```

The build type-checks the project and generates static files in `dist/`, including a prerendered homepage and `builder/index.html`. Serve the directory at the root of an HTTPS site with directory index support. No application server or API keys are required.

## Run the tests

```sh
npm test
npm run build
npx playwright install chromium firefox webkit
npm run test:e2e
```

Stop any existing Vite preview process before running the browser suite. Tests use fictional data, a local production preview and isolated browser contexts. PDF generation checks use Chromium.

## Project map

| Path | Owns |
| --- | --- |
| [Routes](src/routes) and [UI](src/ui) | Landing page, workspace and Sunny Studio styling |
| [Editor](src/editor) and [résumé model](src/resume) | Selection, fields, history and data validation |
| [Storage](src/storage) and [imports](src/imports) | Local drafts and file parsing |
| [Templates](src/templates) and [print styles](src/print) | Shared document layout and print output |
| [Tests](tests) | Unit checks, fixtures and browser workflows |

<details>
<summary>More screenshots</summary>

![Sunny Studio landing page](docs/screenshots/landing.png)

<img src="docs/screenshots/mobile-canvas.png" width="320" alt="Mobile résumé canvas with undo, preview and export controls">

</details>
