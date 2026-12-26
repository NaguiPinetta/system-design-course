<script>
	// The title in square pixels with a hatched shadow.
	const F = { S: ['.####', '#....', '.###.', '....#', '####.'], Y: ['#...#', '.#.#.', '..#..', '..#..', '..#..'], T: ['#####', '..#..', '..#..', '..#..', '..#..'], E: ['#####', '#....', '####.', '#....', '#####'], M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'], D: ['####.', '#...#', '#...#', '#...#', '####.'], I: ['###', '.#.', '.#.', '.#.', '###'], G: ['.####', '#....', '#..##', '#...#', '.####'], N: ['#...#', '##..#', '#.#.#', '#..##', '#...#'] };
	const word = (w, y0) => { let x = 0; const out = []; for (const ch of w) { F[ch].forEach((row, r) => [...row].forEach((c, cc) => c === '#' && out.push([x + cc, y0 + r]))); x += F[ch][0].length + 1; } return { cells: out, w: x - 1 }; };
	const a = word('SYSTEM', 0), b = word('DESIGN', 6);
	const W = Math.max(a.w, b.w) + 0.4;
	const cells = [...a.cells, ...b.cells];
</script>

<svg viewBox="0 0 {W} 11.4" role="img" aria-label="System Design">
	<defs><pattern id="hatch" width=".25" height=".25" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width=".1" height=".25" fill="var(--mut)" /></pattern></defs>
	<g fill="url(#hatch)">{#each cells as [x, y]}<rect x={x + 0.32} y={y + 0.32} width="1" height="1" />{/each}</g>
	<g fill="var(--ink)">{#each cells as [x, y]}<rect {x} {y} width="1.02" height="1.02" />{/each}</g>
</svg>

<style>svg{width:100%;max-width:560px;height:auto;display:block}</style>
