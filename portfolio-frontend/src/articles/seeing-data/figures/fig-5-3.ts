import * as d3 from 'd3';
import { controls, dataTable, isNarrow, readout, reducedMotion, svg, toggle, v, type Figure } from './lib';

// CPOST's half-circle (briefing slides, 6 August 2021, slide 16). The slices are cut
// with vertical lines, and a half-circle is widest in the middle, so slice area does
// not follow the numbers. Cut positions were measured from the slide, as a fraction of
// the half-width from the centre: -0.079 and +0.265. "Sized to the data" solves for the
// cuts that give each slice its true share of the area.
const PARTS = [
	{ key: 'neither', label: 'Disagree with both', people: 187, share: 0.74, color: v('series-1') },
	{ key: 'one', label: 'Agree with one', people: 47, share: 0.18, color: v('dim') },
	{ key: 'both', label: 'Agree with both', people: 21, share: 0.08, color: v('highlight') },
];
type Part = (typeof PARTS)[number];
const CPOST_CUTS = [-0.079, 0.265];

// Area of the unit half-disc to the right of x = d, as a share of the whole.
const rightShare = (d: number) =>
	(Math.acos(Math.max(-1, Math.min(1, d))) - d * Math.sqrt(Math.max(0, 1 - d * d))) / Math.PI;
function cutFor(shareRight: number) {
	let lo = -1;
	let hi = 1;
	for (let i = 0; i < 50; i++) {
		const m = (lo + hi) / 2;
		if (rightShare(m) > shareRight) lo = m;
		else hi = m;
	}
	return (lo + hi) / 2;
}
const DATA_CUTS = [cutFor(0.18 + 0.08), cutFor(0.08)];
const areaShares = (cuts: number[]) => [
	1 - rightShare(cuts[0]),
	rightShare(cuts[0]) - rightShare(cuts[1]),
	rightShare(cuts[1]),
];
const DRAWN = areaShares(CPOST_CUTS);
const pct = (x: number) => `${Math.round(x * 100)}%`;

const figure: Figure = {
	title: 'Every number right, every slice the wrong size',
	caption:
		'CPOST’s chart of who holds insurrectionist views, redrawn. The half-circle is cut with straight vertical lines, so the 8% slice covers a third of the shape and the 74% slice less than half. Sized to the data, the 8% is a sliver at the edge.',
	credit:
		'After Chicago Project on Security and Threats (CPOST) 2021, slide 16; slice areas measured from the slide. Poll: CPOST/NORC, June 2021, 255 million US adults (Pape 2021).',
	mount(el) {
		const narrow = isNarrow(el);
		const W = narrow ? 340 : 520;
		const R = W / 2 - 10;
		const H = R + 12;
		const cx = W / 2;
		const base = R + 6;

		const row = controls(el);
		const root = svg(el, W, H, '').style('margin', '0 auto');

		// A slice between two cut positions (fractions of the radius), as a closed outline.
		const slice = (a: number, b: number) => {
			const xs = d3.range(41).map((i) => a + ((b - a) * i) / 40);
			const pts = xs.map((x) => [cx + x * R, base - Math.sqrt(Math.max(0, 1 - x * x)) * R]);
			return `M${cx + a * R},${base}L${pts.map((p) => p.join(',')).join('L')}L${cx + b * R},${base}Z`;
		};
		const bounds = (cuts: number[]): [number, number][] => [
			[-1, cuts[0]],
			[cuts[0], cuts[1]],
			[cuts[1], 1],
		];
		const paths = root
			.append('g')
			.selectAll('path')
			.data(PARTS)
			.join('path')
			.style('fill', (d) => d.color)
			.style('stroke', v('surface'))
			.style('stroke-width', 3)
			.attr('d', (_, i) => slice(...bounds(CPOST_CUTS)[i]));

		// Labels sit under the chart in fixed columns, so they stay readable however thin a slice gets.
		const legend = document.createElement('div');
		legend.style.cssText = `display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin: 10px auto 0; max-width: ${W}px; font-size: ${narrow ? 13 : 14}px; line-height: 1.35;`;
		el.append(legend);
		const cells = PARTS.map((p) => {
			const c = document.createElement('div');
			c.style.cssText = `border-top: 4px solid ${p.color}; padding-top: 4px;`;
			legend.append(c);
			return c;
		});

		const out = readout(el);
		let current = CPOST_CUTS;
		function draw(honest: boolean) {
			const target = honest ? DATA_CUTS : CPOST_CUTS;
			const t = d3.interpolateArray(current, target);
			const dur = reducedMotion() || current === target ? 0 : 700;
			current = target;
			const shares = areaShares(target);
			root.attr(
				'aria-label',
				honest
					? 'Half-circle sized to the data: disagree with both covers 74% of the area, agree with one 18%, agree with both 8%, a thin slice at the right edge.'
					: `Half-circle as CPOST drew it: disagree with both covers ${pct(DRAWN[0])} of the area, agree with one ${pct(DRAWN[1])}, agree with both ${pct(DRAWN[2])}.`,
			);
			paths
				.transition()
				.duration(dur)
				.attrTween('d', (_, i) => (k: number) => slice(...bounds(t(k))[i]));
			PARTS.forEach((p, i) => {
				const name = document.createElement('strong');
				name.textContent = p.label;
				const nums = document.createElement('div');
				nums.textContent = `${p.people} million (${pct(p.share)})`;
				const area = document.createElement('div');
				area.style.color = 'var(--viz-muted)';
				area.textContent = `${pct(shares[i])} of the area`;
				cells[i].replaceChildren(name, nums, area);
			});
			out.textContent = honest
				? 'Sized to the data, each slice’s area matches its share of people. The 21 million are a thin slice at the edge, and the 187 million who disagree with both fill most of the shape.'
				: `As drawn, the 8% slice covers ${pct(DRAWN[2])} of the half-circle, a lie factor of about ${(DRAWN[2] / 0.08).toFixed(1)}. The 74% slice covers only ${pct(DRAWN[0])}.`;
		}

		toggle(row, 'Size the slices to the data', draw);
		draw(false);

		dataTable(
			el,
			[
				{ label: 'Group', value: (d: Part) => d.label },
				{ label: 'Millions', value: (d) => d.people, numeric: true },
				{ label: 'Share of people', value: (d) => pct(d.share), numeric: true },
				{ label: 'Share of area as drawn', value: (d) => pct(DRAWN[PARTS.indexOf(d)]), numeric: true },
				{ label: 'Lie factor', value: (d) => (DRAWN[PARTS.indexOf(d)] / d.share).toFixed(1), numeric: true },
			],
			PARTS,
		);
	},
};

export default figure;
