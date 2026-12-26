import { toc } from '$lib/content.js';

export function load() {
	const t = toc();
	const parts = [...new Set(t.map((e) => e.part))].filter((p) => p.startsWith('Part'));
	const mods = t.filter((e) => e.mod).map((e) => ({ n: e.mod.n, name: e.mod.name, slug: e.mod.slug, lessons: e.mod.lessons, part: e.part, items: t.filter((x) => x.module === e.mod.n && x.level === 2).map((x) => ({ slug: x.slug, title: x.title })) }));
	const kit = t.filter((e) => e.slug.startsWith('kit/')).map((e) => ({ slug: e.slug, title: e.title }));
	const cases = t.filter((e) => e.slug.startsWith('case-studies/')).map((e) => ({ slug: e.slug, title: e.title }));
	return { parts, mods, kit, cases, crumb: 'Home' };
}
