# glitchapp
Glitch the image with slider

https://glitch.yamanoku.app/

TypeScript source lives in `src/` and is compiled to `js/` with [tsrs](https://github.com/oxc-project/tsrs).

```sh
npm ci
npm run typecheck
npm run build
npm run deploy
```

`npm run deploy` builds the TypeScript before deploying.

## Deploy

Pushes to `main` deploy to Cloudflare Workers with GitHub Actions
(`.github/workflows/deploy.yml`). You can also run the workflow manually from
the Actions tab.

Set these repository secrets before the first deploy:

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

The token needs permission to deploy Workers. The account ID is shown in the
Cloudflare dashboard.
