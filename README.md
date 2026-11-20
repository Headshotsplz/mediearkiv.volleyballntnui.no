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
For et større arkiv eller nedlasting av originaler bør bildene flyttes til
egen bildelagring.

## Kontroll

`npm test` kontrollerer albumstruktur og kreditering.
