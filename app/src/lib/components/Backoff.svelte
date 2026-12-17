<script>
	// Callers that failed together retry with exponential backoff; jitter breaks up the waves.
	let callers = $state(6), retries = $state(3), first = $state(2), jitter = $state(false);
	let W = $state(600), H = $state(260);
	const BUD = 20, SPAN = 32, L = 34, R = 14, T = 16, B = 28;
	const sim = $derived.by(() => {
		let seed = 7;
		const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
		const rows = [], buckets = {};
		for (let c = 0; c < callers; c++) {
			let t = 0; const ts = [0];
			for (let k = 0; k < retries; k++) { const cap = first * 2 ** k; t += jitter ? cap * (0.15 + 0.85 * rnd()) : cap; ts.push(t); }
			rows.push(ts);
			ts.slice(1).forEach((v) => { if (v <= BUD) { const b = Math.round(v * 2); buckets[b] = (buckets[b] || 0) + 1; } });
		}
		return { rows, wave: Math.max(0, ...Object.values(buckets)), late: rows.flat().filter((v) => v > BUD).length };
	});
	const x = (t) => L + ((W - L - R) * Math.min(t, SPAN)) / SPAN;
	const rh = $derived((H - T - B) / callers);
</script>

<h2>Make the callers stop coming back together</h2>
<div class="sim grow">
	<div>
		<label for="bo-c">Callers that failed together <b>{callers}</b></label><input id="bo-c" type="range" min="2" max="10" bind:value={callers} />
		<label for="bo-r">Retries each <b>{retries}</b></label><input id="bo-r" type="range" min="1" max="4" bind:value={retries} />
		<label for="bo-f">First wait <b>{first} s</b></label><input id="bo-f" type="range" min="1" max="4" bind:value={first} />
		<label class="tog"><input type="checkbox" bind:checked={jitter} /> Add jitter</label>
		<p class="stat">Biggest wave: <b>{sim.wave}</b> {sim.wave === 1 ? 'call' : 'calls'} at once<br />Past the budget: <b>{sim.late}</b> {sim.late === 1 ? 'try' : 'tries'} dropped</p>
	</div>
	<div class="fig" bind:clientWidth={W} bind:clientHeight={H}>
		<svg width={W} height={H} aria-label="Retry times for each caller">
			<line x1={x(BUD)} y1={T - 8} x2={x(BUD)} y2={H - B} stroke="var(--ink)" stroke-dasharray="3 3" />
			<text x={x(BUD) - 4} y={T + 2} text-anchor="end">20 s budget</text>
			{#each [0, 10, 20, 30] as t}<text x={x(t)} y={H - 8} text-anchor="middle">{t} s</text>{/each}
			{#each sim.rows as ts, c}
				{@const y = T + rh * (c + 0.5)}
				<line x1={L} y1={y} x2={W - R} y2={y} stroke="var(--line)" />
				<text x={L - 8} y={y + 4} text-anchor="end">{c + 1}</text>
				{#each ts as v, k}
					{#if k === 0}<rect x={x(v) - 4} y={y - 4} width="8" height="8" fill="var(--mut)" />
					{:else}<circle cx={x(v)} cy={y} r={Math.max(3, Math.min(6, rh / 3))} fill={v > BUD ? 'var(--bg)' : 'var(--ink)'} stroke="var(--ink)" stroke-width="1.5" />{/if}
				{/each}
			{/each}
		</svg>
	</div>
</div>
<p class="hint mono">Square: the first failure · dots: retries · hollow: past the budget. Turn jitter on.</p>

<style>
	.sim{display:grid;grid-template-columns:220px minmax(0,1fr);gap:20px}
	label{display:flex;justify-content:space-between;font-size:14px;margin-top:10px}
	label b{font:500 13px var(--mono)}
	.tog{justify-content:flex-start;gap:8px;cursor:pointer;margin-top:14px}
	.stat{font:13px var(--mono);margin-top:10px}
	.fig{position:relative;min-height:260px;border:1px solid var(--line)}
	svg{position:absolute;inset:0}
	svg text{font:12px var(--mono);fill:var(--mut)}
	.hint{font-size:13px;color:var(--mut);margin:10px 0 0}
	@media(max-width:640px){.sim{grid-template-columns:1fr}}
</style>
