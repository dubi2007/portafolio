The two Three.js modules are bundled locally, without CDN requests. From the repository root, with Three.js 0.179.1 and esbuild 0.25.12 installed:

```sh
npx esbuild src/portfolio-background.mjs --bundle --minify --format=esm --target=es2020 --legal-comments=inline --outfile=assets/portfolio-background-3d-contrast.js
npx esbuild src/developer-room.mjs --bundle --minify --format=esm --target=es2020 --legal-comments=inline --outfile=assets/developer-room-character.js
```

The room posters are still renders from the modeled scene.
