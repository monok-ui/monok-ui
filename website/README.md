# Monok UI Marketplace (Static Prototype)

A zero-backend, zero-database static marketplace website powered by:

- Compiled **`Sculpted Solid`** tokens & styles (`../design-packs/sculpted-solid/dist/index.css`)
- Static registry index (`../registry/index.json`) & AI discovery file (`../registry/llms.txt`)
- GitHub Issue Forms for component, design pack, and platform requests

## Local Preview

Run a static HTTP server from the **repository root** (`D:\Creative\monok-ui`) so relative paths to `../registry/` and `../design-packs/` resolve directly:

```sh
# Option 1: serve
npx serve .
# Open http://localhost:3000/website/

# Option 2: Python built-in server
python -m http.server 4173
# Open http://localhost:4173/website/
```

> If you open `website/index.html` directly over `file://`, browsers block `fetch('../registry/index.json')` and the page falls back to a small 3-item embedded preview snippet. Always serve over HTTP to load the full registry.

## Verification

From the repository root:

```sh
node --check website/app.js
node website/smoke-check.mjs
```

`smoke-check.mjs` verifies required files, JS syntax, relative asset paths, zero `backdrop-filter` rules in `website/styles.css`, and `registry/index.json` validity.

## Static / Edge Deployment

Because all paths are relative to the repository layout, assemble a single static publish directory (for example `dist-marketplace/`) containing:

```text
dist-marketplace/
├── index.html                           # optional redirect to /website/
├── website/
│   ├── index.html
│   ├── app.js
│   └── styles.css
├── registry/
│   ├── index.json
│   ├── llms.txt
│   └── manifests/
└── design-packs/
    └── sculpted-solid/
        └── dist/
            └── index.css
```

### Cloudflare Pages

- **Build command** (example shell step):
  ```sh
  mkdir -p dist-marketplace/design-packs/sculpted-solid \
    && cp -R website registry dist-marketplace/ \
    && cp -R design-packs/sculpted-solid/dist dist-marketplace/design-packs/sculpted-solid/dist
  ```
- **Build output directory**: `dist-marketplace`

### GitHub Pages

Run the same copy step inside a GitHub Actions workflow and deploy `dist-marketplace` with `actions/upload-pages-artifact` + `actions/deploy-pages`.

### Product Scope & Governance

- 100% MIT open source.
- Charts / data visualization engines and rich-text (WYSIWYG) editors are explicitly out of scope.
- No backend database: requests flow through GitHub Issue Forms and submissions through Pull Requests + CI checks.
