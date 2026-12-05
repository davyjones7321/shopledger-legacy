# Repository Guidelines

## Project Structure & Module Organization

This repository is a small Node.js/Express application. `server.js` configures the app and serves the browser UI in `public/` (`index.html`, `js/app.js`, `css/style.css`). API endpoints live in `routes/`; reusable business logic lives in `lib/` (pricing, tax, coupons, inventory, orders, Khata ledger, invoices, reports, dates, and JSON storage). `config.js` contains shop settings and business rules. `data/db.json` is the local application data file. Printable architecture documentation is in `docs/`. There is currently no test directory.

## Build, Test, and Development Commands

- `npm install` installs dependencies declared in `package.json`.
- `npm start` runs `node server.js`; by default the app listens on port 3000. Set `PORT` to use another port.
- `npm test` is a placeholder that exits with “no test specified”; there is no automated test suite configured yet.

## Coding Style & Naming Conventions

Follow the existing CommonJS style (`require`, `module.exports`) and use two spaces for indentation. Keep route handlers in `routes/` and put reusable calculations or persistence operations in `lib/`. Use lowercase filenames such as `pricing.js`; exported functions use descriptive camelCase names. Preserve the existing JSON data shape when changing `data/db.json`, and keep money calculations rounded consistently with existing helpers.

## Testing Guidelines

No test framework or coverage requirement is configured. For changes, manually exercise the affected flow locally and review the JSON data changes carefully. Do not treat `npm test` as validation until a real test suite is added.

## Commit & Pull Request Guidelines

The available Git history contains only one commit, so no established commit convention can be inferred. Use a short imperative summary (for example, `Fix stock release on order cancellation`). Pull requests should explain user-visible behavior and data changes, list validation performed, and include screenshots for browser UI changes. Call out any changes to `config.js` or the structure of `data/db.json`.

## Security & Configuration Tips

`data/db.json` contains customer and sales records; avoid committing real customer data or unnecessary changes to it. Keep secrets out of source control: `config.js` currently includes an admin key and shop details, so deployment should review how those values are configured and protected.
