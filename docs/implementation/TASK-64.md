# TASK-64: Update the tools that build the site

The build tools had known security warnings (SvelteKit 2 and its cookie package). Move to SvelteKit 3, Vite 8 and adapter-static 4, without
changing any page. The finished site is static, so the warnings never concerned a reader.

1. The settings of `svelte.config.js` go into `vite.config.js`, as SvelteKit 3 asks.
2. `$lib/` becomes `#lib/` (declared in `package.json`), and `base` is worked out from `resolve('/')`.
3. Compare every built page with the page of the old build, run all tests, and try the site in a browser.
