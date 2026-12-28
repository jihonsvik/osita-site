# Osita-nettsiden

Nettsiden på playosita.com ligger i `public/`. Cloudflare Workers publiserer hele
mappen som statiske filer. Domenet er koblet til Workeren `osita-site` i Cloudflare.

## Automatisk publisering

1. Push dette repoet til det private GitHub-repoet `osita-site`, med `main` som standardgren.
2. Åpne **Workers & Pages → osita-site → Settings → Builds → Connect** i Cloudflare.
3. Godkjenn GitHub-tilgang til bare nettsiderepoet og velg repoet.
4. Velg `main` som produksjonsgren. Bruk reporoten, la byggekommandoen stå tom,
   og bruk `npx wrangler deploy` som publiseringskommando.
5. Kontroller første publisering under **Deployments**, og åpne playosita.com.

Etter tilkobling publiseres endringer automatisk ved push til `main`.
