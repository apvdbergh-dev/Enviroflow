# 3D-scènes

Bron van `src/assets/js/scene.js`. De site zelf heeft geen npm-pakketten nodig: de gebundelde uitvoer staat in de repo.
Na een wijziging hier opnieuw bundelen (in een losse map met `npm i three@0.178.0 esbuild@0.25.5`):

    NODE_PATH=<map>/node_modules <map>/node_modules/.bin/esbuild src/scene3d/index.js --bundle --minify \
      --format=iife --global-name=EFScene --target=es2020 --legal-comments=none --outfile=src/assets/js/scene.js

- `kit.js`: podium (licht, camera), materialen, lekbak, vloeistof, druppel
- `models.js`: aggregaat, IBC, vat, stelling, voertuigen, persoon, tank
- `scenes.js`: de scènes; `update(p, tijd)` met p = scrollvoortgang 0..1
- `src/lib/scene-spec.mjs`: kiest per product de scène en haalt de maten uit `products.json`
- stilstaande beelden (`src/assets/img/scenes/`) komen uit dezelfde scènes: `node scripts/make-posters.mjs`

three.js: MIT-licentie, © three.js authors.
