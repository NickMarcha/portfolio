import { button, controls, isNarrow, readout, svg, v, type Figure } from './lib';

// Four loops that all start and end at "Show", drawn as circles hanging from one
// point, innermost first, like the nested-loop diagram in Hauser's group's lectures.
const LEVELS = [
	{
		n: 1,
		step: 'Brush',
		long: 'Show and brush',
		text: 'Level one, show and brush: show a view, brush a selection, and see it highlighted in the linked views. The tightest loop, and where most analysis happens.',
	},
	{
		n: 2,
		step: 'Combine brushes',
		long: 'Between the lines',
		text: 'Level two, between the lines: combine brushes with AND, OR and subtract, across several views, until they describe one feature precisely.',
	},
	{
		n: 3,
		step: 'Derive, smart brush',
		long: 'Dive deeper',
		text: 'Level three, dive deeper: derive new attributes such as a gradient, or use smart brushes, to reach patterns that are not in any column of the data. The result goes back to level one as something you can brush.',
	},
	{
		n: 4,
		step: 'Domain-specific tools',
		long: 'Application-specific features',
		text: 'Level four, application-specific features: methods built for one field, like a classifier for vortices in blood flow. Their output also feeds back into show and brush.',
	},
];

const figure: Figure = {
	title: 'Four nested loops of interactive visual analysis',
	caption:
		'Every loop starts and ends at “Show”. The inner loop is quick and simple; each outer loop takes longer and reaches further, and whatever it produces comes back to be shown and brushed again.',
	credit: 'Levels after Muigg et al. 2008. Drawing after the nested-loops diagram in Helwig Hauser’s group’s visual analytics lectures at the University of Bergen.',
	mount(el) {
		const narrow = isNarrow(el);
		const W = narrow ? 340 : 520;
		const STEP = narrow ? 34 : 44; // radius added per level
		const TOP = 34;
		const H = TOP + 2 * STEP * LEVELS.length + 16;
		const cx = W / 2;
		const fs = narrow ? 13 : 14;

		const row = controls(el);
		const root = svg(
			el,
			W,
			H,
			'Four circles hanging from one point labelled Show, nested inside each other. Level one, the smallest, goes through Brush. Level two goes through Combine brushes, level three through Derive and smart brush, and level four, the largest, through Domain-specific tools. Each loop returns to Show.',
		).style('margin', '0 auto');

		const defs = root.append('defs');
		const marker = (id: string, color: string) =>
			defs
				.append('marker')
				.attr('id', id)
				.attr('viewBox', '0 0 10 10')
				.attr('refX', 6)
				.attr('refY', 5)
				.attr('markerWidth', 7)
				.attr('markerHeight', 7)
				.attr('orient', 'auto-start-reverse')
				.append('path')
				.attr('d', 'M0,0 L10,5 L0,10 z')
				.style('fill', color);
		const uid = Math.random().toString(36).slice(2, 8);
		marker(`loop-${uid}-off`, v('muted'));
		marker(`loop-${uid}-on`, v('highlight'));

		// Point on circle i at angle a (degrees clockwise from the top).
		const pt = (r: number, a: number) => {
			const t = (a * Math.PI) / 180;
			return [cx + r * Math.sin(t), TOP + r - r * Math.cos(t)];
		};
		const loops = root
			.append('g')
			.selectAll('path')
			.data(LEVELS)
			.join('path')
			.attr('d', (d) => {
				const r = STEP * d.n;
				const gap = 60 / d.n + 4; // keep arrow ends clear of the "Show" label
				const [x0, y0] = pt(r, gap);
				const [x1, y1] = pt(r, 360 - gap);
				return `M${x0},${y0} A${r},${r} 0 1 1 ${x1},${y1}`;
			})
			.style('fill', 'none');

		const labels = root
			.append('g')
			.selectAll('text')
			.data(LEVELS)
			.join('text')
			.attr('x', cx)
			.attr('y', (d) => TOP + 2 * STEP * d.n - STEP / 2 + 5)
			.attr('text-anchor', 'middle')
			.style('font-size', `${fs}px`)
			// A halo in the figure's background color keeps the outer loops from crossing the text.
			.style('stroke', v('surface'))
			.style('stroke-width', 5)
			.style('stroke-linejoin', 'round')
			.style('paint-order', 'stroke')
			.text((d) => `L${d.n} · ${d.step}`);

		root
			.append('text')
			.attr('x', cx)
			.attr('y', TOP - 12)
			.attr('text-anchor', 'middle')
			.style('font-size', `${fs + 2}px`)
			.style('font-weight', 700)
			.style('fill', v('ink'))
			.text('Show');

		const out = readout(el);
		const buttons: HTMLButtonElement[] = [];
		function pick(n: number) {
			for (const b of buttons) b.setAttribute('aria-pressed', String(Number(b.dataset.n) === n));
			loops
				.style('stroke', (d) => (d.n === n ? v('highlight') : v('muted')))
				.style('stroke-width', (d) => (d.n === n ? 3 : 1.5))
				.style('opacity', (d) => (d.n === n ? 1 : 0.7))
				.attr('marker-end', (d) => `url(#loop-${uid}-${d.n === n ? 'on' : 'off'})`);
			labels
				.style('fill', (d) => (d.n === n ? v('ink') : v('muted')))
				.style('font-weight', (d) => (d.n === n ? 700 : 400));
			out.textContent = LEVELS[n - 1].text;
		}
		for (const l of LEVELS) {
			const b = button(row, `Level ${l.n}`, () => pick(l.n));
			b.dataset.n = String(l.n);
			b.title = l.long;
			buttons.push(b);
		}
		pick(1);
	},
};

export default figure;
