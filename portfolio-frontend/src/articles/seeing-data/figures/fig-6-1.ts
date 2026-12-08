import * as d3 from 'd3';
import { dataTable, isNarrow, jet, svg, v, type Figure } from './lib';

// CIEDE2000 color difference: about 1 is one just-noticeable step.
function de2000(c1: string, c2: string) {
	const p = d3.lab(c1);
	const q = d3.lab(c2);
	const rad = Math.PI / 180;
	const C1 = Math.hypot(p.a, p.b);
	const C2 = Math.hypot(q.a, q.b);
	const Cb7 = ((C1 + C2) / 2) ** 7;
	const G = 0.5 * (1 - Math.sqrt(Cb7 / (Cb7 + 25 ** 7)));
	const a1 = (1 + G) * p.a;
	const a2 = (1 + G) * q.a;
	const Cp1 = Math.hypot(a1, p.b);
	const Cp2 = Math.hypot(a2, q.b);
	const hue = (x: number, y: number) => (x === 0 && y === 0 ? 0 : (Math.atan2(y, x) / rad + 360) % 360);
	const h1 = hue(a1, p.b);
	const h2 = hue(a2, q.b);
	let dh = 0;
	if (Cp1 * Cp2 !== 0) {
		dh = h2 - h1;
		if (dh > 180) dh -= 360;
		else if (dh < -180) dh += 360;
	}
	const dL = q.l - p.l;
	const dC = Cp2 - Cp1;
	const dH = 2 * Math.sqrt(Cp1 * Cp2) * Math.sin((dh / 2) * rad);
	const Lb = (p.l + q.l) / 2;
	const Cpb = (Cp1 + Cp2) / 2;
	let hb = h1 + h2;
	if (Cp1 * Cp2 !== 0) {
		if (Math.abs(h1 - h2) > 180) hb += hb < 360 ? 360 : -360;
		hb /= 2;
	}
	const T =
		1 -
		0.17 * Math.cos((hb - 30) * rad) +
		0.24 * Math.cos(2 * hb * rad) +
		0.32 * Math.cos((3 * hb + 6) * rad) -
		0.2 * Math.cos((4 * hb - 63) * rad);
	const SL = 1 + (0.015 * (Lb - 50) ** 2) / Math.sqrt(20 + (Lb - 50) ** 2);
	const SC = 1 + 0.045 * Cpb;
	const SH = 1 + 0.015 * Cpb * T;
	const Cpb7 = Cpb ** 7;
	const RT = -2 * Math.sqrt(Cpb7 / (Cpb7 + 25 ** 7)) * Math.sin(60 * Math.exp(-(((hb - 275) / 25) ** 2)) * rad);
	return Math.sqrt((dL / SL) ** 2 + (dC / SC) ** 2 + (dH / SH) ** 2 + RT * (dC / SC) * (dH / SH));
}

// OKLab (Ottosson 2020), for blending two colors the way CSS `in oklab` does.
const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
function toOklab(hex: string): [number, number, number] {
	const c = d3.rgb(hex);
	const [r, g, b] = [c.r, c.g, c.b].map((x) => toLinear(x / 255));
	const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
	const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
	const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
	return [
		0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
		1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
		0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
	];
}
function fromOklab([L, a, b]: number[]): string {
	const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
	const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
	const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
	const rgb = [
		4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
		-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
		-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
	];
	const [R, G, B] = rgb.map((x) => 255 * toGamma(Math.min(1, Math.max(0, x))));
	return d3.rgb(R, G, B).formatHex();
}
function mixOklab(from: string, to: string) {
	const a = toOklab(from);
	const b = toOklab(to);
	return (t: number) => fromOklab(a.map((x, i) => x + (b[i] - x) * t));
}

const NAVY = '#000080';
const YELLOW = '#ffff00';
const MAPS = [
	// Cooper et al. (2021) compare these (minus MATLAB's parula, which is not freely
	// licensed). The last two blend the same two colors in sRGB and in OKLab.
	{ id: 'viridis', label: 'Viridis', f: d3.interpolateViridis },
	{ id: 'magma', label: 'Magma', f: d3.interpolateMagma },
	{ id: 'jet', label: 'Jet (rainbow)', f: jet },
	{ id: 'rdbu', label: 'Blue to red (diverging)', f: (t: number) => d3.interpolateRdBu(1 - t) },
	{ id: 'srgb', label: 'Navy to yellow, mixed in sRGB', f: d3.interpolateRgb(NAVY, YELLOW) },
	{ id: 'oklab', label: 'Navy to yellow, mixed in OKLab', f: mixOklab(NAVY, YELLOW) },
];

const STEPS = 16;
const STEP_MAX = 24;

// Everything the rows and the table show, worked out once per map.
const STATS = MAPS.map((cm) => {
	const pts = d3.range(STEPS + 1).map((i) => ({ t: i / STEPS, c: cm.f(i / STEPS), L: d3.lab(cm.f(i / STEPS)).l }));
	const steps = d3.range(STEPS).map((i) => ({ t: i / STEPS, c: cm.f((i + 0.5) / STEPS), d: de2000(pts[i].c, pts[i + 1].c) }));
	const lo = d3.min(steps, (s) => s.d)!;
	const hi = d3.max(steps, (s) => s.d)!;
	return { ...cm, pts, steps, rising: pts.every((p, i) => i === 0 || p.L > pts[i - 1].L), ratio: hi / lo };
});

/** Kovesi's test image: a fine sine wave on a ramp, fading out toward the bottom. */
function sineRamp(canvas: HTMLCanvasElement, f: (t: number) => string) {
	const W = 512;
	const H = 64;
	canvas.width = W;
	canvas.height = H;
	const ctx = canvas.getContext('2d')!;
	const img = ctx.createImageData(W, H);
	const AMP = 0.05; // about 12.5 of 255 grey levels, as in Kovesi's sineramp
	const lut = d3.range(1024).map((i) => d3.rgb(f(i / 1023)));
	for (let y = 0; y < H; y++) {
		const a = AMP * (1 - y / (H - 1)) ** 2;
		for (let x = 0; x < W; x++) {
			const t = AMP + (1 - 2 * AMP) * (x / (W - 1)) + a * Math.sin((2 * Math.PI * x) / 8);
			const c = lut[Math.round(Math.max(0, Math.min(1, t)) * 1023)];
			const k = (y * W + x) * 4;
			img.data[k] = c.r;
			img.data[k + 1] = c.g;
			img.data[k + 2] = c.b;
			img.data[k + 3] = 255;
		}
	}
	ctx.putImageData(img, 0, 0);
}

const figure: Figure = {
	title: 'Colormaps side by side',
	caption:
		'Each row is one colormap. The strip is Kovesi’s test image: a fine wave on top of the colormap, fading out toward the bottom. On a uniform map the wave is equally easy to see all the way across; where it fades, the map has a flat spot. The middle chart is lightness along the map, the right one how big each of 16 equal steps looks (1 is roughly one just-noticeable difference). Viridis and magma rise steadily with even steps. Jet’s lightness peaks and falls, and its steps jump. Blue to red rises and falls on purpose, as a diverging map. The last two rows blend the same navy and yellow: in sRGB the middle steps are huge and the ends tiny; in OKLab they even out.',
	credit:
		'Maps after Cooper et al. 2021; test image after Kovesi 2015; OKLab after Ottosson 2020. Viridis and magma: van der Walt and Smith 2015; jet as in matplotlib; blue to red is ColorBrewer RdBu. Lightness is CIELAB L*; step size is the CIEDE2000 color difference.',
	mount(el) {
		const narrow = isNarrow(el);
		const grid = document.createElement('div');
		grid.style.cssText = narrow
			? 'display: grid; grid-template-columns: 1fr 1fr; gap: 4px 12px; align-items: center;'
			: 'display: grid; grid-template-columns: minmax(0, 1.6fr) 120px 150px; gap: 6px 16px; align-items: center;';
		el.append(grid);

		const head = (text: string, span = '') => {
			const h = document.createElement('div');
			h.textContent = text;
			h.style.cssText = `font-size: 13px; color: var(--viz-muted); ${span}`;
			grid.append(h);
		};
		if (narrow) head(`Under each test image: lightness 0 to 100 (left) and step size 0 to ${STEP_MAX} (right).`, 'grid-column: 1 / -1;');
		else {
			head('Colormap and test image');
			head('Lightness, 0 to 100');
			head(`Step size, 0 to ${STEP_MAX}`);
		}

		const SW = 150;
		const SH = 52;
		const x = d3.scaleLinear().domain([0, 1]).range([2, SW - 2]);
		const yL = d3.scaleLinear().domain([0, 100]).range([SH - 2, 2]);
		const yS = d3.scaleLinear().domain([0, STEP_MAX]).range([SH - 2, 2]);

		for (const m of STATS) {
			const cell = document.createElement('div');
			cell.style.cssText = narrow ? 'grid-column: 1 / -1; margin-top: 10px;' : '';
			const name = document.createElement('div');
			name.style.cssText = 'font-size: 14px; font-weight: 700; margin-bottom: 2px;';
			name.textContent = m.label;
			const canvas = document.createElement('canvas');
			canvas.style.cssText = 'display: block; width: 100%; height: 44px; border-radius: 3px; image-rendering: auto;';
			canvas.setAttribute('role', 'img');
			canvas.setAttribute(
				'aria-label',
				`${m.label}: test image. ${m.ratio < 2.2 ? 'The wave stays visible across the whole strip.' : 'The wave fades in places and stands out in others.'}`,
			);
			sineRamp(canvas, m.f);
			cell.append(name, canvas);
			grid.append(cell);

			// Lightness sparkline, points in the map's own colors.
			const gl = svg(grid, SW, SH, `${m.label}: lightness ${m.rising ? 'rises at every step' : 'does not rise at every step'}, from ${m.pts[0].L.toFixed(0)} to ${m.pts[STEPS].L.toFixed(0)}.`).style('width', '100%');
			gl.append('rect').attr('x', 0).attr('y', 0).attr('width', SW).attr('height', SH).style('fill', 'none').style('stroke', v('grid'));
			gl.append('path')
				.attr('d', d3.line<(typeof m.pts)[number]>().x((d) => x(d.t)).y((d) => yL(d.L))(m.pts))
				.style('fill', 'none')
				.style('stroke', v('ink'))
				.style('stroke-width', 1.5);
			gl.selectAll('circle')
				.data(m.pts)
				.join('circle')
				.attr('cx', (d) => x(d.t))
				.attr('cy', (d) => yL(d.L))
				.attr('r', 3)
				.style('fill', (d) => d.c)
				.style('stroke', v('ink'))
				.style('stroke-width', 0.75);

			// Step sizes, as bars in the map's colors, on one shared scale for every row.
			const wrap = document.createElement('div');
			wrap.style.cssText = 'display: flex; align-items: center; gap: 8px;';
			grid.append(wrap);
			const gs = svg(wrap, SW, SH, `${m.label}: step sizes from ${d3.min(m.steps, (s) => s.d)!.toFixed(1)} to ${d3.max(m.steps, (s) => s.d)!.toFixed(1)}; the biggest step is ${m.ratio.toFixed(1)} times the smallest.`).style('width', '100%');
			gs.append('rect').attr('x', 0).attr('y', 0).attr('width', SW).attr('height', SH).style('fill', 'none').style('stroke', v('grid'));
			const bw = (SW - 4) / STEPS;
			gs.selectAll('rect.bar')
				.data(m.steps)
				.join('rect')
				.attr('class', 'bar')
				.attr('x', (d) => x(d.t) + 0.5)
				.attr('width', bw - 1)
				.attr('y', (d) => yS(Math.min(STEP_MAX, d.d)))
				.attr('height', (d) => SH - 2 - yS(Math.min(STEP_MAX, d.d)))
				.style('fill', (d) => d.c)
				.style('stroke', v('axis'))
				.style('stroke-width', 0.5);
			const ratio = document.createElement('div');
			ratio.style.cssText = 'font-size: 13px; font-variant-numeric: tabular-nums; white-space: nowrap; color: var(--viz-ink);';
			ratio.textContent = `${m.ratio.toFixed(1)}×`;
			ratio.title = 'Biggest step divided by smallest step';
			wrap.append(ratio);
		}

		const note = document.createElement('p');
		note.className = 'viz-readout';
		note.textContent = 'The number after each step chart is the biggest step divided by the smallest: 1.0 would be perfectly even.';
		el.append(note);

		dataTable(
			el,
			[
				{ label: 'Colormap', value: (d: (typeof STATS)[number]) => d.label },
				{ label: 'Lightness from', value: (d) => d.pts[0].L.toFixed(0), numeric: true },
				{ label: 'Lightness to', value: (d) => d.pts[STEPS].L.toFixed(0), numeric: true },
				{ label: 'Rises at every step', value: (d) => (d.rising ? 'yes' : 'no') },
				{ label: 'Smallest step', value: (d) => d3.min(d.steps, (s) => s.d)!.toFixed(1), numeric: true },
				{ label: 'Biggest step', value: (d) => d3.max(d.steps, (s) => s.d)!.toFixed(1), numeric: true },
				{ label: 'Biggest ÷ smallest', value: (d) => d.ratio.toFixed(1), numeric: true },
			],
			STATS,
		);
	},
};

export default figure;
