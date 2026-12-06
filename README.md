# Kappa UI

Kappa provides Vue 3 components and application blocks for dicehub applications.
The package is ESM-only.

## Install

Use Vue `^3.5.0` and Node.js `>=24.19.0 <25`. The commands below use pnpm
`10.26.0`.

Install Kappa and Vue from npm:

```bash
pnpm add @dicehub/kappa vue@^3.5.0
```

## Use

Import the component styles and theme once in your application entry point:

```ts
import "@dicehub/kappa/styles/kappa.css";
import "@dicehub/kappa/styles/theme-kappa.css";
```

Import components from their public modules:

```vue
<script setup lang="ts">
import { Button } from "@dicehub/kappa/components/button";
</script>

<template>
  <Button>Run simulation</Button>
</template>
```

Set `data-kappa-theme="light"` or `data-kappa-theme="dark"` on an ancestor of your
components. Light is the default.

Kappa imports support strict TypeScript checks with `skipLibCheck: false` and
`moduleResolution: "Bundler"`.

## Documentation

Read the [documentation](https://kappa-ui.com) for component APIs, blocks, and
examples. The [package guide](packages/kappa/README.md) covers package usage.
Use the [Kappa UI skill](https://kappa-ui.com/skills/kappa-ui/SKILL.md) to choose
components for a Vue application. The [Markdown index](https://kappa-ui.com/llms.txt)
links to the guides and examples for each component and block.
For docs deployment and optional analytics configuration, see the
[deployment guide](docs/DEPLOYMENT.md).

## License

Kappa source code, examples, and documentation text are available under the
[MIT license](LICENSE), copyright 2026 dicehub GmbH.

Adapted third-party source, dependencies, and bundled fonts keep their own
licenses. See the [third-party notices](packages/kappa/THIRD_PARTY_NOTICES.md) and
[font licenses](packages/kappa-docs-astro/public/fonts/).

Documentation artwork under `packages/kappa-docs-astro/public/` and brand artwork,
including the exported `DicehubLogo` artwork, are excluded from Kappa's MIT
license. Component code remains MIT. The MIT license does not grant trademark
rights.
