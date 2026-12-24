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

## My Gallery

All gallery content is in [src/gallery/projects.ts](src/gallery/projects.ts). The components read from that file, so you never need to touch them to change a project.

| To do this | Change this in `projects.ts` |
| --- | --- |
| Add or remove a project | Add or delete an entry in `projects` |
| Change the display order | Move the entry up or down |
| Feature a project | `featured: true` |
| Change the device | `device`: `phone-portrait`, `phone-landscape`, `monitor`, `laptop` or `browser` |
| Change the filters it appears under | `categories`: any of `games`, `computer`, `mobile` |
| Show a Live Demo or Download button on the card | `links: [{ label: 'Live Demo', href: '...', primary: true }]` |
| Finish a placeholder entry | Replace its text, then delete `placeholder: true` |

### Adding screenshots and videos

1. Put the files in `public/gallery/<project-id>/`.
2. Set `src` on the matching `media` item, without `public`:

```ts
media: [
  { type: 'image', src: '/gallery/neon-runner/01.webp', alt: 'Player jumping between rooftops' },
  { type: 'video', src: '/gallery/neon-runner/trailer.mp4', poster: '/gallery/neon-runner/trailer.webp', alt: 'Gameplay trailer' },
]
```

An item without `src`, or whose file cannot be loaded, shows a labelled placeholder. Media is never stretched or cropped: if its shape differs from the screen, black bars fill the gap. To match the screen to your media, set `screenRatio`, for example `screenRatio: 9 / 16`.

Use WebP images up to about 1600 px on the long side, and H.264 MP4 videos. Always give videos a `poster`: videos only download when a visitor presses play.
