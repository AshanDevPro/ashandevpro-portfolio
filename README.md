# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.

## Admin dashboard

Projects, WebGL game demos, categories and the texts on the site are managed at `/admin/`. Changes go live as soon as you save. No code change or deploy is needed.

### First sign-in

1. Deploy the site, then open `https://<your domain>/admin/` once.
2. In cPanel, open File Manager and read `ashandevpro-data/setup-code.txt`. The folder is next to `public_html`, not inside it.
3. Enter the code and choose a password.

**Forgot the password?** Delete `ashandevpro-data/admin.json` in File Manager, open `/admin/` again and repeat the steps. Your content stays.

The server needs PHP 8.1 or newer with the `zip` extension (cPanel → Select PHP Version).

### Adding a WebGL demo

1. Build for WebGL and zip the build folder, with `index.html` inside.
2. In the dashboard, open **Game demos → New game demo** and drop the ZIP on the page.
3. Add a title, thumbnail and controls, set the status to Published and save. The game is at `/play/<address>`.

Unity's gzip and Brotli compression both work. For a game hosted elsewhere, choose **Embed from another site** and paste its address or embed code.

Uploaded games run on your own domain, so only upload builds you trust.

### Where things are stored

| What | Where on the server | Changed by a deploy |
| --- | --- | --- |
| Content, password, last 40 backups | `~/ashandevpro-data/` (private) | Never |
| Images, videos, game builds | `public_html/uploads/` | Never |
| Published content the site reads | `public_html/uploads/content.json` | Never |

Backups in the dashboard cover the content, not the uploaded files. Download both folders now and then for a full copy.

### Code

| Part | Folder |
| --- | --- |
| Dashboard | `src/admin/` |
| Server side (PHP) | `public/api/` |
| Content fields | `src/content/types.ts`, checked by `public/api/lib/validate.php` |
| Starting content, used until the first sign-in | `src/content/defaults.ts` |
| Public project and game pages | `src/site/` |

To run the dashboard locally, install PHP and use two terminals: `npm run dev:api` and `npm run dev`. Then open `http://localhost:5173/admin/`. Local content is separate from the live site.
