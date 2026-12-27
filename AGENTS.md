# Cute Vitae v2

This branch uses React, Vite and strict TypeScript. Keep résumé content on the device. Never log imported files, drafts or contact details. Use fictional data for tests and screenshots.

## Local development

Use Node 24.3+ and npm ci. Start Vite with npm run dev. Run npm test and npm run build before the browser suite. Install the browser engines with npx playwright install chromium firefox webkit and run npm run test:e2e.

## Ownership

- Keep page flows in src/routes and shared branding in src/ui.
- Keep the schema and history independent of React in src/resume.
- Put IndexedDB access in src/storage and file readers in src/imports. Load document readers only on demand.
- Keep selection and editor controls in src/editor. The preview and printed résumé share src/templates and src/print.
- Add regression cases for any field or saving change. Check both designs, mobile editing and the exported PDF.
- Keep v1 localStorage untouched. Do not treat example content as user data.
