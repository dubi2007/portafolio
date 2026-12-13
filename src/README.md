The background is bundled locally, without CDN requests.

Rebuild from the repository root with Three.js 0.179.1 and esbuild 0.25.12 installed:

```sh
npx esbuild src/portfolio-background.mjs --bundle --minify --format=esm --target=es2020 --legal-comments=inline --outfile=assets/portfolio-background-3d-contrast.js
```
