# Osita-nettsiden

Nettsiden på playosita.com. En Cloudflare Worker, `osita-site`, publiserer mappen `public/` som
statiske filer. Domenet er koblet til Workeren i Cloudflare.

- `public/`: siden, bildet og kortfilmen med startbilde. Cloudflare tar imot filer på høyst 25 MiB.
- `src/worker.js`: sender filmen i deler når nettleseren ber om det (HTTP Range). iPhone trenger det for å
  spille av video. Alt annet går utenom skriptet.
- `wrangler.jsonc`: oppsettet for Cloudflare.

## Publisering

Push til `main`, så publiserer Cloudflare automatisk. Se **Workers & Pages → osita-site → Deployments**.

Dette repoet er **offentlig** på GitHub. Alt som legges inn, blir liggende i historikken.

Kobles det til på nytt: **Settings → Builds → Connect**, velg bare dette repoet, `main` som
produksjonsgren, tom byggekommando og `npx wrangler deploy` som publiseringskommando.
