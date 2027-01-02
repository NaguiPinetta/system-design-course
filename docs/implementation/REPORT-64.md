# REPORT-64: Update the tools that build the site

Done on this computer, 2027-01-02.

- SvelteKit 3, Vite 8, adapter-static 4 and the matching Svelte plugin. `npm audit`: 0 warnings.
- All 162 pages have the same text and structure as in the old build; only script and style links were left out of the comparison.
- 241 tests pass, 0 fail.
- Browser, under a subfolder address as on GitHub Pages: home page, moving to a lesson and the address of its video.
- The build prints notes about older Svelte spellings (`class:`, `use:`). They still work.

Not checked: the Pages workflow with these versions; it runs at the next push.
