// Everything a learner does stays in this browser.
export const store = {
	get(k, d = null) { try { const v = localStorage.getItem('sd:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
	set(k, v) { try { localStorage.setItem('sd:' + k, JSON.stringify(v)); } catch {} }
};
export const withBase = (s, base) => (s || '').replaceAll('"@/', `"${base}/`).replace(/^@\//, base + '/');
