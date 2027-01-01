# LinguaGo

A browser extension for Firefox to help translate as you browse the web.

## About

LinguaGo is a browser extension created with Angular to make it easier to looks up words in foreign languages as you read in them.

## Translators

### Apertium

Apertium is a free and open source machine translator hosted by developers themselves. It supports a wide vareity of language pairs and is the LinguaGo's default translator.

See more: https://www.apertium.org/index.eng.html

### LibreTranslate

LibreTranslate is another free and open source translation model. LinguaGo accesses it through the LinguaGo API, so the upstream URL and any required LibreTranslate credential are configured on the API server rather than in the extension.

See more: https://libretranslate.com/

### Google Translate (Unofficial)

LinguaGo uses an unofficial API for Google Translate to provide a more robust translation engine than Apertium with more flexibilty than Apertium. However, it is not supported by Google and could break at any time.

See more: https://www.npmjs.com/package/google-translate-api-x, https://translate.google.com

## Installation

LinguaGo is available as a Firefox add-on here: https://addons.mozilla.org/en-US/firefox/addon/linguago1/

Alternatively, you can install the provided zip from [`releases`](https://github.com/AdamGuidarini/LinguaGo/releases)

## Build and Run

### Dependencies

 - Linux, macOS or Windows (built and tested on Linux)
 - Node.js 22.x (https://nodejs.org)
 - Yarn 1.22.x (`npm install -g yarn`)

All other tools (Angular CLI, esbuild, web-ext, TypeScript) are installed locally by `yarn` from `yarn.lock`. The build uses `cp`, so on Windows use WSL or Git Bash.

To fetch dependencies, run:
```bash
yarn
```

### Development

For a keyless localhost API, run:
```bash
yarn start:dev
```

If localhost requires a key, create `.env.local` (which is gitignored):
```bash
LINGUAGO_API_KEY=your-local-key
```

Then run `yarn start:dev`. A shell environment variable takes precedence over `.env.local`.

### Production

Set `LINGUAGO_API_KEY` in `.env.local` or your shell, then run:
```bash
yarn build
```

Production builds fail if the key is missing. The built extension is placed in `web-ext-artifacts/linguago-[version].zip`, and the compiled files are placed in `dist/lingua-go`.

You can load the existing compiled files into a browser without rebuilding by running `yarn start`.

### GitHub release builds

Add `LINGUAGO_API_KEY` as a secret in the repository or its `production` GitHub environment. The manual **Release build** workflow runs the tests and lint, builds the production extension, and uploads the ZIP as a workflow artifact. Protect the `production` environment and only run the workflow from trusted commits.

### API key handling

The build generates ignored environment files under `src/environments/`, and the client sends the key to the LinguaGo API as `x-api-key`. This is separate from any upstream LibreTranslate credential configured on the server.

The key is embedded in the compiled extension and can be extracted from the ZIP. Treat it as an abuse deterrent, not as a replacement for server-side rate limiting or privileged credentials. The source ZIP command excludes `.env.local`, generated environment files, and Angular cache files. If CORS applies to your deployment, allow the `x-api-key` header in the API's preflight response.
