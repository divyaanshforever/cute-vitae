![Cute Vitae — Your résumé, your way](docs/branding/banner.svg)

# Cute Vitae

A free résumé builder that runs in your browser. Start from scratch or import a file, edit sections directly on the page, and export a PDF without an account or watermark.

**[Open Cute Vitae](https://cute-vitae.pages.dev/)** · [Start a résumé](https://cute-vitae.pages.dev/builder/) · [Quick start](#quick-start) · [Editing](#editing) · [Import and export](#import-and-export) · [Privacy](#privacy) · [Development](#development)

![Cute Vitae showing a live résumé beside the selected job’s editing panel](docs/screenshots/studio.png)

## Quick start

Use Node.js 24.3 or later in the 24.x series and npm. No API keys or database setup are required.

```sh
git clone --branch redesign/v2 https://github.com/divyaanshforever/cute-vitae.git
cd cute-vitae
npm ci
npm run dev
```

Open the URL Vite prints in your terminal. Choose **Start creating** or go directly to `/builder`.

## Editing

Add a job description when creating a version or from its application card. Choose **Analyze listing** to extract details from an English-language posting. Review and correct the suggested requirements, responsibilities and skills before saving. The original listing and your notes stay in this browser, outside the résumé and PDF.

Use **Check skill matches** while reviewing the listing or open **Skill matches** on a saved application. The check uses the reviewed skills and this version’s résumé text. It highlights examples, simple mentions and related terms separately. Check each excerpt yourself. A missing term means the matcher didn’t find it, and a match alone can’t establish proficiency.

Choose **Tailor** on a version with a job listing. Review each skill, move an existing example up or describe relevant work in your own words. **Keep change** stages the edit for review. **Save version** writes the reviewed changes to that application only. Leaving the dashboard discards unsaved changes.

- **Start fresh, import a résumé or browse templates.** Template examples open as empty drafts so sample details stay out of your PDF.
- **Discover experience** turns activities like tutoring, club events and volunteering into résumé entries. Choose **Discover** in Studio to add to an existing draft. Review the wording, dates and optional skills before saving.
- **Select a section** to edit it alongside the live document. On a phone, tap **Done** to return to the page.
- **Import from GitHub** in Projects to fill a project from a public repository. Paste its URL, review the suggested fields and choose **Fill project**. Existing values are unchecked. When GitHub lists a homepage, the website appears below the project name and the repository address follows the description. Both URLs are clickable in the PDF and readable on paper. Confirm the suggested dates against your own work and add your contribution to the description. Undo reverses the entire import.
- **Add GitHub activity** from Projects or **Add section**. Confirm the profile username, choose a calendar year or the last 12 months, then select **Load activity**. Use **Refresh activity** to update the snapshot. Reorder it like any other section, change colours and statistics, or switch off **Include in PDF** to keep it in Studio only.
- **Turn on Passport photo** in Profile to reserve a 35 × 45 mm space at the top right. Print at actual size (100%) to attach a physical photo. Or choose **Upload photo**, adjust the crop and select **Use photo**. The cropped image stays in your local draft and appears in the résumé PDF. Cover letters omit the photo. Turning the switch off removes the photo and its space from this draft.
- **Choose Design** to try Classic, Modern, Editorial or Studio. Adjust the typeface, text size, accent and spacing. Check the A4 page fit after changing the layout.
- **Choose Cover letter** to write a matching letter. Start from an application version to prefill the role and company. Insert an example from your résumé, edit it and choose **Preview letter**. **Export PDF** prints the letter separately. Return to the résumé to export it. Letters save locally with their draft and new versions start with a fresh letter.
- **Open Checkup** to review numbered notes on the page. Select a note to edit its field or open the exact line in Writing Coach. Invalid fields need a fix before export. Writing, date overlap and page length suggestions are optional. Dismissed suggestions reset when you leave Studio.
- **Open Versions** next to a draft or in Studio to make an independent copy for an application. Compare it with the current master or another version, rename it, or duplicate it. Each copy saves in this browser. Editing a master leaves existing versions unchanged.

<details>
<summary>View the homepage, workspace and mobile editor</summary>

![Cute Vitae homepage](docs/screenshots/landing.png)

![Workspace with options to start fresh, import a résumé or browse templates](docs/screenshots/hub.png)

<img src="docs/screenshots/mobile-canvas.png" width="320" alt="Mobile editor showing the résumé canvas, template picker and export controls">

</details>

## Import and export

Choose a file up to **8 MB** with up to **100,000 characters** of extracted text. Review the text and section headings before creating a draft.

| Format | Import guidance |
| --- | --- |
| PDF | Up to 50 pages with selectable text. Check column order and paste any missing text from scanned pages. |
| DOCX | Check headings and line breaks. The selected résumé template replaces the original formatting. |
| TXT | Use UTF-8 text with section headings on separate lines. |

The importer uses headings and line order to group content. If multiple jobs appear together, put an **Experience** heading before each role.

Choose **Export PDF** from Studio or **Review PDF** from Checkup. Review the clean page without annotations, then choose **Print / Save PDF**. Select **Save as PDF** in the print dialog. For best results, use A4 paper at 100% scale, disable browser headers and footers, and check the page breaks.

## Privacy

Cute Vitae reads files locally and stores drafts in IndexedDB. Drafts stay in the browser profile where you created them. If two tabs edit the same draft, you can save a separate copy to preserve both versions.

Project import requests public metadata and languages directly from GitHub using the repository owner and name. If a description is missing, it also requests the README for a short summary. The rest of the résumé stays in the browser.

Loading or refreshing GitHub activity sends the selected username and period to Cute Vitae’s GitHub endpoint. It reads the public calendar from GitHub without a token. The graph represents the whole profile. Private repository details are unavailable. The daily counts and colours are saved with the local draft. Viewing, printing or reopening a saved graph makes no GitHub request.

**Clearing site data removes local drafts.** Private browsing may also discard them when the window closes. If storage is unavailable, export a PDF before leaving. On shared devices, delete your draft from the workspace when you finish.

## Development

The app uses React, TypeScript and Vite. The production build generates a static site in `dist/` with a prerendered homepage and a separate `builder/index.html`. Serve it from the root of an HTTPS site with directory index support.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run typecheck` | Check TypeScript |
| `npm test` | Run unit tests with Vitest |
| `npm run build` | Type-check and generate the production site |
| `npm run preview` | Preview the production build locally |

### Browser tests

Stop any running Vite preview server first. Playwright starts its own preview and uses isolated browser contexts with fictional résumés.

```sh
npm run build
npx playwright install chromium firefox webkit
npm run test:e2e
```

The suite covers editing, mobile layouts, file imports, draft recovery and conflicting saves. PDF generation and pagination checks run in Chromium.

### Checks and deployment

The build includes a [Cloudflare Pages Worker](https://developers.cloudflare.com/pages/functions/advanced-mode/) for `POST /api/github-activity`. Development and preview use the same handler. Static-only hosting can display saved graphs but needs this endpoint to load new snapshots. GitHub may change its calendar markup or limit requests. Incomplete responses leave the previous snapshot untouched.

[GitHub Actions](https://github.com/divyaanshforever/cute-vitae/actions/workflows/checks.yml) runs unit tests, builds the app and runs browser tests on pushes and pull requests. After checks pass on `redesign/v2`, the deployment job publishes the tested `dist/` files to [Cloudflare Pages](https://cute-vitae.pages.dev/). Pull requests and other branches never publish to production.

The publish step uses the repository secrets `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN`. The token needs Cloudflare Pages edit access for the hosting account. To retry the latest deployment, run the workflow manually on `redesign/v2`. The workflow skips superseded commits.

### Project structure

| Directory | Responsibility |
| --- | --- |
| [Routes](src/routes) and [UI](src/ui) | Homepage, workspace and shared styling |
| [Editor](src/editor) and [résumé model](src/resume) | Section controls, history and validation |
| [Storage](src/storage) and [imports](src/imports) | Local drafts and document parsing |
| [Templates](src/templates) and [print styles](src/print) | Shared page layouts and PDF output |
| [Tests](tests) | Unit tests, sample documents and browser workflows |
