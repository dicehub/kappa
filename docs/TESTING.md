# Testing

Read when changing public behavior, package exports, test commands, or CI checks.

Use Node and pnpm versions from the repository manifests. Install Chromium with:

```sh
pnpm --filter @dicehub/kappa-docs-astro exec playwright install --with-deps chromium
```

Git and OpenSSL must be available. No service credentials are needed.

CI sets `CHOKIDAR_USEPOLLING=true` for development-server checks to avoid native
file-watcher exhaustion in shared containers. File watching remains enabled.
Owned Astro test servers use `--ignore-lock` to stay in the foreground when an
agent runs the suite. This lets the harness observe startup and stop its server.

```sh
pnpm test            # Public checks and the approved logic cases
pnpm test:blackbox   # Public checks and the approved private logic cases
```

Each command builds and packs Kappa, installs the tarball in separate core and
full consumers, checks declarations, runs real CLI processes, builds the docs,
and tests the browser UI. The consumers use the exact workspace dependency graph
and frozen installs. Core installation excludes the six optional runtime peers.
The production docs build also runs the 34 retained public artifact checks.
Their expected sidecar paths use the released route manifest, without calling
the application's private path mapper. Selected artifact and logic checks must
all pass; skipped, cancelled, or todo cases fail the gate.

The docs check also fetches displayed workspace sources over HTTP and compiles
the copied Vue components against the installed package. Imports must use
public dependencies. Compiler and browser failures are both reported; a failed
source check does not hide browser results.

The browser tests use owned preview servers and per-test HTTP data. They stop
their own processes. Existing local development servers remain available.
The development check uses its own source, dependency files, caches, and build
output. It warms the two measured routes before checking the live session
across `sync` and `build`. Script failures during those commands fail the test;
cold startup and intentional native-navigation cancellations are separate
diagnostics. Production checks still require client-side page transitions.
Cloudflare, npm, GitLab, geocoding, and map-provider responses are controlled at
the network boundary. CLI credentials and package publications are synthetic.
Unlisted external browser requests fail the test.

Reports, logs, failed-test traces, and consumer lock proofs are saved under
`test-results/blackbox/<run>/`. The console also gives the temporary consumer
path for inspection. CI collects these reports. Deployment uses the normal docs
build, which does not contain the test-consumer routes.

For a focused browser run:

```sh
pnpm test:blackbox -- --project=consumer --grep 'controlled'
```

The package, CLI, and logic checks still run. Browser retries are disabled so
the result records the first attempt. The complete browser suite has a 45-minute
process budget for its single-worker run. Individual test and assertion timeouts
remain defined by Playwright and the relevant specs.

Component documentation tests check the part hierarchy and Ark UI links on
the same page as the examples. The shell gallery tests group previews by
layout and viewport. Use the spec file or the parent test title with
`--grep`. Playwright shows the individual checks as named steps in the trace.
Keep tests that need a fresh page for hydration, focus, or saved state separate.

The contribution and adversarial review rules are in
[CONTRIBUTING.md](../CONTRIBUTING.md) and [REVIEW.md](../REVIEW.md).

## GitLab CI

The `build` job checks types, builds the package and production docs, and
validates the package. Two jobs then run in parallel.

- `verify-cli` runs the CLI and logic tests.
- `prepare-browser` packs the built library, checks both installed consumers,
  and builds the test site. One archive holds the site, test sources, package
  tarball, and frozen consumer lockfile.

Eight `browser` jobs each restore that archive and install the locked dependencies.
Playwright assigns each test to one shard. Each job uses one worker, a separate
preview server and test service, and its own JUnit report and failure traces.
The `verify-docs` job uses a separate copy to test the changelog and compile
examples fetched over HTTP. Docs deployment and package publication require
these checks and all eight shards to pass. To retry a failed shard, retry that
job in GitLab.

With Chromium installed, these commands run shard 3 locally.

```sh
pnpm build
node tests/blackbox/ci-browser.mjs prepare
node tests/blackbox/ci-browser.mjs shard 3/8
```

## Test exceptions

Private tests are limited to non-trivial logic that public tests cannot reliably
check. Two cases in `tests/blackbox/logic/shiki-owner.test.mjs` protect ownership
of real Shiki resources:

- Cleanup disposes an already usable highlighter.
- Cancellation disposes a highlighter delivered later and prevents ready,
  settled, or error state from changing after cancellation.

Rendering checks cannot prove disposal: provider cleanup clears public state
even if the owned resource is not disposed. These cases use real Shiki, its
JavaScript engine, TypeScript grammar, and GitHub Light theme. A nonempty
`codeToHtml` call succeeds before cleanup and reports disposal afterward. Late
delivery uses a promise gate, without a fake highlighter, patched method, or
mock-call assertion. Both cases run through `pnpm test` and `pnpm test:blackbox`.
They protect the private owner's disposal contract; they do not prove that Vue
calls the owner during provider cleanup.

The case "supports whole-field editing, scrubbing, modifiers, rollback, and
cleanup" in `packages/kappa-docs-astro/e2e/number-input-scrubbable.spec.ts`
overrides the pointer-lock API to check that pending requests are not duplicated.
Keep this exception until a native browser test covers the same pending sequence.
