# NTNUI Volleyball – mediearkiv

Separat mediearkiv for `mediearkiv.volleyballntnui.no`.

## Publisering på Vercel

Importer dette repositoryet som et eget prosjekt.

- Framework preset: Other
- Build command: `npm run build`
- Output directory: `dist`
- Root directory: repositoryets rot

`vercel.json` inneholder byggeinnstillingene. Koble bare mediearkivets
subdomene til dette prosjektet. Hovednettsiden har sitt eget prosjekt.

## Legge til bilder

Originalbildene oppbevares lokalt i `bilder/ÅR/ALBUM/` og er utelatt fra Git.
Legg en `album.json` i albummappen for tittel, fotograf, kreditering og kategori
(se `album-mal.json`). Ikke legg til en lisens uten fotografens tillatelse.

Kjør lokalt:

```sh
npm ci
npm run prepare:images
npm run build
npm start
```

Åpne `http://127.0.0.1:4174`. På Windows kan også `Start mediearkiv.cmd` brukes.

Klargjøringen lager WebP-filer med lengste side på maksimalt 2400 piksler
uten beskjæring og med riktig bildeorientering. Originalene endres ikke.
`web-archive/` inneholder nettbildene og albuminformasjonen som skal sjekkes
inn i Git. Push endringene etter lokal kontroll; Vercel bygger fra denne mappen
og trenger ikke tilgang til originalene.

Nedlastingsknappen tilbyr nettversjonen. Originalfiler publiseres ikke.
Undermapper med bilder vises inne i det overordnede albumet, for eksempel
`bilder/2026/Julebord/Fotoveggen/`. Undermappen har sin egen `album.json`;
fotografkrediteringen arves ikke fra albumet over. Bruk `"creditNotRequired": true`
for selvutløserbilder som uttrykkelig skal vises uten kreditering.

For å klargjøre bare ett album og beholde øvrige publiserte album uendret:

```sh
node scripts/prepare-images.cjs --album=2026/Julebord/Fotoveggen
```

For et større arkiv eller nedlasting av originaler bør bildene flyttes til
egen bildelagring.

## Kontroll

`npm run build` lager også små WebP-forhåndsvisninger (maks 600 × 600 piksler,
uten beskjæring) fra de publiserte nettbildene. Disse brukes i albumoversikten
og bilderutenettet. Bildevisning og nedlasting bruker fortsatt de store nettbildene.
Forhåndsvisningene genereres automatisk i `dist/thumbnails`, også ved publisering,
og endrer ikke originalfiler, albumutvalg eller stabile bildelenker.

`npm test` kontrollerer albumstruktur og kreditering.
