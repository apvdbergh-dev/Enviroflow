# 3D-scènes

Bron van `src/assets/js/scene.js`. De site zelf heeft geen npm-pakketten nodig: de gebundelde uitvoer staat in de repo.
Na een wijziging hier opnieuw bundelen (in een losse map met `npm i three@0.178.0 esbuild@0.25.5`):

    NODE_PATH=<map>/node_modules <map>/node_modules/.bin/esbuild src/scene3d/index.js --bundle --minify \
      --format=iife --global-name=EFScene --target=es2020 --legal-comments=none --outfile=src/assets/js/scene.js

- `kit.js`: podium (licht, camera), materialen, lekbak, vloeistof, druppel
- `generator.js`: het aggregaat (`src/assets/3d/aggregaat.bin`, gzip), materialen en opschriften. Het model zelf staat in
  `scripts/model-aggregaat` en wordt gemaakt met Blender 4.5 (`pip install bpy`): `python gen.py <pad>/aggregaat.bin`
- `models.js`: IBC, vat, stelling, oplegger, motor, tank
- `vehicles.js`: auto, bestelbus en vrachtwagencabine (één glad vlak; ramen, naden en lampen tekent de shader)
- `index.js`: de speler. Draait in een worker met OffscreenCanvas, zodat scrollen nooit op 3D wacht; zonder worker draait hij
  op de pagina zelf (testen met `?nowork`), en `?no3d` toont alleen de stilstaande beelden
- mensen: `src/assets/3d/*.bin` met `mens.webp`, geladen door `human()` in `kit.js` (zie `src/assets/3d/LICENTIE.txt`)
- `scenes.js`: de scènes; `update(p, tijd)` met p = scrollvoortgang 0..1
- `src/lib/scene-spec.mjs`: kiest per product de scène en haalt de maten uit `products.json`
- stilstaande beelden (`src/assets/img/scenes/`) komen uit dezelfde scènes: `node scripts/make-posters.mjs`

three.js: MIT-licentie, © three.js authors.
