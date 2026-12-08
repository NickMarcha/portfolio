import * as d3 from 'd3';
import { button, controls, dataTable, isNarrow, jet, readout, v, type Figure } from './lib';

// A short version of Liu and Heer's (2018) triplet task. Each trial shows a reference
// color and two colors from the same colormap, one lower and one higher in value. The
// two distances are in a 1:2 ratio, as in their (30, 50, 90) example, and the span
// (sum of both distances) is 30, 45 or 60 out of 100. The reader picks the one closer
// to the reference. Maps are their first study's, minus the diverging blue-orange.
const MAPS = [
	{ id: 'viridis', label: 'Viridis', f: d3.interpolateViridis },
	{ id: 'blues', label: 'Blues', f: (t: number) => d3.interpolateBlues(0.1 + 0.9 * t) },
	{ id: 'jet', label: 'Jet (rainbow)', f: jet },
];
const PER_MAP = 5;
const SPANS = [30, 45, 60];

type Trial = { map: (typeof MAPS)[number]; ref: number; near: number; far: number; nearLeft: boolean };
type Answer = { trial: Trial; correct: boolean; ms: number };

function makeTrials(): Trial[] {
	const trials: Trial[] = [];
	for (const map of MAPS) {
		for (let i = 0; i < PER_MAP; i++) {
			const span = SPANS[i % SPANS.length];
			const small = span / 3;
			const big = span - small;
			const nearBelow = Math.random() < 0.5;
			// Keep both candidates inside 0..100.
			const lo = nearBelow ? small : big;
			const hi = nearBelow ? big : small;
			const ref = Math.round(lo + Math.random() * (100 - lo - hi));
			const near = nearBelow ? ref - small : ref + small;
			const far = nearBelow ? ref + big : ref - big;
			trials.push({ map, ref, near, far, nearLeft: Math.random() < 0.5 });
		}
	}
	return d3.shuffle(trials);
}

const figure: Figure = {
	title: 'Pick the closer color',
	caption:
		'A few rounds of Liu and Heer’s experiment. Each round shows a reference color and two colors from the same colormap, one lower in value and one higher; pick the one closer to the reference. One is always twice as far away as the other. After 15 rounds you get your accuracy for each colormap. In their study, with about 55 people per experiment, viridis gave the most accurate answers and jet the least.',
	credit:
		'Task after Liu and Heer 2018 (triplet judgments; spans 30, 45 and 60). Viridis: van der Walt and Smith 2015; Blues: ColorBrewer; jet as in matplotlib.',
	mount(el) {
		const narrow = isNarrow(el);
		let trials = makeTrials();
		let k = 0;
		let answers: Answer[] = [];
		let shownAt = 0;

		const row = controls(el);
		const restart = button(row, 'Start over', () => start());
		const progress = document.createElement('span');
		progress.style.cssText = 'font-variant-numeric: tabular-nums; color: var(--viz-muted);';
		row.append(progress);

		const stage = document.createElement('div');
		stage.style.cssText = `display: grid; grid-template-columns: 1fr ${narrow ? '72px' : '110px'} 1fr; gap: ${narrow ? 10 : 18}px; align-items: end; max-width: 520px; margin: 8px auto 0;`;
		el.append(stage);
		const SW = narrow ? 64 : 96;

		const swatch = (h: number) => {
			const s = document.createElement('div');
			s.style.cssText = `width: 100%; height: ${h}px; border-radius: 8px; border: 1px solid var(--border);`;
			return s;
		};
		const choice = (side: string) => {
			const b = document.createElement('button');
			b.type = 'button';
			b.className = 'triplet-choice';
			b.style.cssText = 'display: flex; flex-direction: column; gap: 6px; align-items: stretch; padding: 6px; border: 2px solid transparent; border-radius: 10px; background: none; cursor: pointer; font: inherit; color: var(--viz-ink);';
			const sw = swatch(SW);
			const label = document.createElement('span');
			label.style.cssText = 'font-size: 14px;';
			label.textContent = `${side} is closer`;
			b.append(sw, label);
			return { b, sw, label };
		};
		const left = choice('Left');
		const right = choice('Right');
		const mid = document.createElement('div');
		mid.style.cssText = 'display: flex; flex-direction: column; gap: 6px; align-items: stretch; padding: 6px 0 8px;';
		const refSw = swatch(SW * 0.75);
		const refLabel = document.createElement('span');
		refLabel.style.cssText = 'font-size: 13px; text-align: center; color: var(--viz-muted);';
		refLabel.textContent = 'Reference';
		mid.append(refSw, refLabel);
		stage.append(left.b, mid, right.b);

		// The colormap as a legend, as in the study.
		const legend = document.createElement('div');
		legend.style.cssText = 'max-width: 520px; margin: 14px auto 0; font-size: 13px; color: var(--viz-muted);';
		const bar = document.createElement('div');
		bar.setAttribute('aria-hidden', 'true');
		bar.style.cssText = 'height: 14px; border-radius: 3px; margin-bottom: 2px;';
		const ends = document.createElement('div');
		ends.style.cssText = 'display: flex; justify-content: space-between;';
		ends.innerHTML = '<span>0</span><span class="legend-name"></span><span>100</span>';
		legend.append(bar, ends);
		el.append(legend);

		const out = readout(el);
		const next = button(controls(el), 'Next', () => show());
		next.hidden = true;

		function show() {
			next.hidden = true;
			if (k >= trials.length) return finish();
			const t = trials[k];
			const [lv, rv] = t.nearLeft ? [t.near, t.far] : [t.far, t.near];
			left.sw.style.background = t.map.f(lv / 100);
			right.sw.style.background = t.map.f(rv / 100);
			refSw.style.background = t.map.f(t.ref / 100);
			bar.style.background = `linear-gradient(to right, ${d3.range(33).map((i) => t.map.f(i / 32)).join(', ')})`;
			ends.querySelector('.legend-name')!.textContent = t.map.label;
			for (const c of [left, right]) {
				c.b.disabled = false;
				c.b.style.borderColor = 'transparent';
			}
			progress.textContent = `Round ${k + 1} of ${trials.length}`;
			out.textContent = 'Which color is closer in value to the reference in the middle?';
			left.b.setAttribute('aria-label', `Round ${k + 1}, ${t.map.label}: left color is closer`);
			right.b.setAttribute('aria-label', `Round ${k + 1}, ${t.map.label}: right color is closer`);
			shownAt = performance.now();
		}

		function pick(leftPicked: boolean) {
			const t = trials[k];
			const ms = performance.now() - shownAt;
			const correct = leftPicked === t.nearLeft;
			answers.push({ trial: t, correct, ms });
			for (const c of [left, right]) c.b.disabled = true;
			(t.nearLeft ? left : right).b.style.borderColor = v('series-3');
			const [lv, rv] = t.nearLeft ? [t.near, t.far] : [t.far, t.near];
			out.textContent = `${correct ? 'Right.' : 'Not this time.'} Reference ${t.ref}; left ${lv}, right ${rv}. The ${t.nearLeft ? 'left' : 'right'} one is ${Math.abs(t.near - t.ref)} away, the other ${Math.abs(t.far - t.ref)}.`;
			k++;
			next.textContent = k >= trials.length ? 'See your results' : 'Next';
			next.hidden = false;
			next.focus();
		}
		left.b.addEventListener('click', () => pick(true));
		right.b.addEventListener('click', () => pick(false));

		function finish() {
			progress.textContent = 'Done';
			for (const c of [left, right]) c.b.disabled = true;
			const rows = MAPS.map((m) => {
				const a = answers.filter((x) => x.trial.map.id === m.id);
				return {
					label: m.label,
					correct: a.filter((x) => x.correct).length,
					total: a.length,
					time: d3.median(a, (x) => x.ms) ?? 0,
				};
			});
			out.textContent =
				`Your results: ${rows.map((r) => `${r.label} ${r.correct} of ${r.total}`).join(', ')}. ` +
				'Five rounds per map is far too few to prove anything, but in Liu and Heer’s study, with over two thousand answers per map, viridis was the most accurate and jet the least.';
			dataTable(
				el,
				[
					{ label: 'Colormap', value: (r: (typeof rows)[number]) => r.label },
					{ label: 'Correct', value: (r) => `${r.correct} of ${r.total}` },
					{ label: 'Median time (s)', value: (r) => (r.time / 1000).toFixed(1), numeric: true },
				],
				rows,
				'Show your results',
			);
			restart.focus();
		}

		function start() {
			trials = makeTrials();
			k = 0;
			answers = [];
			el.querySelector(':scope > details.viz-table')?.remove();
			show();
		}

		show();
	},
};

export default figure;
