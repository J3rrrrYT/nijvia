# Deployment at ₹0

## Public guest pilot

[Open Nijvia](https://nijvia-learn.merecoin513.chatgpt.site). This public Sites deployment runs the browser classroom including both WASM runtimes. It uses a static guest build, with no identity backend or server credentials. Visitors need no ChatGPT or GitHub login. Existing progress belongs to this origin. Avoid changing the URL during a cohort.

[OpenAI's hosting guidance](https://help.openai.com/en/articles/20001339-creating-and-using-chatgpt-sites) lists free Plus and Pro hosting through **31 January 2027**. Check hosting terms before that date. Unpublish or move the pilot before charges could apply. Do not enable credit purchases or usage-based billing. No paid plan, payment method or cloud database is required by this code.

For a fresh public guest package run `npm run guest`. Upload only the resulting `.guest/` folder to a static host permitting WebAssembly and sandboxed workers. Set the static root to that folder. Keep the licence files. The guest build omits the account SDK chunk and disables account and service-worker startup. Rebuild before publishing each change.

## Account-enabled pilot

Use a separate free [Cloudflare Workers](https://developers.cloudflare.com/workers/platform/pricing/) deployment for a pilot if a free account is available. The [Workers limits](https://developers.cloudflare.com/workers/platform/limits/) include 100,000 dynamic requests per day and 10 ms CPU per invocation on Free. Matching static assets are served independently. The cold-start cost, rate limits and GitHub API budget make this a small-cohort deployment. Review [workers.dev guidance](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/) before a production launch. Use an existing domain if available. Avoid purchases. [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) make Pages unsuitable for this account service.

1. On a free account confirm Workers Free and no billing. Stop if a payment method or upgrade is required. Check that the configured worker name is unused in your account. Choose a unique name in `wrangler.jsonc` to avoid replacing an existing service.
2. Run `npm ci` and `npm run build`. Run `npx wrangler@4.177.0 deploy --dry-run` to validate bundling and `npx wrangler@4.177.0 dev --local` to preview. The configuration directs /api/* through the server and sends static requests to the built files. Avoid uploading any server secrets in static assets or in the Wrangler vars block.
3. After a successful staging check, run `npx wrangler@4.177.0 login` followed by `npx wrangler@4.177.0 deploy`. This starts in guest mode. Record the HTTPS origin. Follow [SETUP.md](SETUP.md) using that origin and authorized hostname.
4. In Cloudflare Workers & Pages → your Worker → Settings → Variables and Secrets set the six runtime secrets FIREBASE_WEB_CONFIG, FIREBASE_PROJECT_ID, DATA_REPO, DATA_TOKEN, PROGRESS_KEY and APP_ORIGIN. Enter the JSON without outer shell quotes. STORAGE_PROVIDER is already set to github. Save the changes and deploy. See [Worker secrets](https://developers.cloudflare.com/workers/configuration/secrets/).
5. Run the staging checks in SETUP.md. Keep the service in guest mode until the tests succeed. Limit enrolment and monitor failures. Free limits can suspend requests. Never switch on automatic upgrades.

## Existing Node host

The Node server uses loopback by default. Use an existing HTTPS reverse proxy on a trusted host with strict request and rate limits. Supply secrets through the host and run `npm ci --omit=dev`, `npm run build` and `node server.mjs`. For a container build use `docker build -t nijvia .` and bind the published port to loopback behind HTTPS. The container listens on port 8080. Do not expose a development server directly to the internet. Roll back by redeploying the previous reviewed commit with the same environment and key. Check schema compatibility first.
