---
read_when:
  - Deploying the documentation website
  - Configuring analytics or changing the documentation build
---

# Documentation deployment

GitLab CI deploys the static Astro site to Cloudflare Pages from protected `dev`.
The public domain is `kappa-ui.com`; `www.kappa-ui.com` redirects to it. The Pages
project is `dicehub-kappa-ui`. The `build` job produces the docs artifact that
`deploy-docs` uploads. See `.gitlab-ci.yml` for the deployment commands.

## Optional Umami analytics

Set these project variables in GitLab, with protection enabled, variable
expansion disabled, and environment scope `*`:

| Variable | Value |
| --- | --- |
| `PUBLIC_UMAMI_SCRIPT_URL` | HTTPS URL of the Umami tracker script |
| `PUBLIC_UMAMI_WEBSITE_ID` | Public identifier of the Kappa website in Umami |

The scope includes `verify`, which builds the site before the deployment job.
The values become public in the HTML. Use no account credentials or API tokens.
There are no production defaults in the repository. If either variable is
empty, the build omits analytics configuration. Changing either value requires
a new build and deployment; Cloudflare runtime variables are not used.

Page views are sent only from `kappa-ui.com` and `www.kappa-ui.com`. Local and
preview hosts do not load the tracker. Astro page-load events cover initial
visits and navigation, including Back and Forward. URL query strings and
fragments are removed from both page and referrer URLs. Session recording stays
disabled in Umami.

## Verification

Browser builds use dummy values from `e2e/analytics-fixture.ts`. Analytics tests
intercept script and collector requests; test visits never enter live statistics.
When reusing a build with `KAPPA_E2E_SKIP_BUILD=1`, build with these dummy values
first. In CI, the `build` job builds the deployment artifact with the actual
GitLab variables. The browser jobs build their own copy with the dummy values
(`tests/blackbox/web.mjs`). Dummy values must never be deployed.

After deployment, check an initial visit, sidebar navigation, and Back/Forward
in the Umami dashboard. Local builds without the variables must omit the
`kappa-analytics` configuration element.

## Tracker security review

The tracker executes third-party JavaScript in the docs page. Its source is a
protected build setting, restricted to HTTPS without embedded credentials.
The configured service is the dicehub-managed Umami instance on Twenty. Keep
control of that service and limit changes to the build variables to maintainers.
The loader checks the hostname before requesting the script. It sends page
views without query strings or fragments and does not enable session recording.
The published component library includes no analytics code.
