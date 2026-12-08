// Scrolling to something far down the article. Figures load lazily as the page scrolls
// past them, and each one that loads above the target pushes it further down, so a
// single scrollIntoView stops short. This scrolls, waits until the page stops moving,
// and if the target is not in place yet, jumps the rest of the way. It gives up after
// a few seconds, and at once if the reader starts scrolling on their own.

export function scrollToSettled(
	target: HTMLElement,
	opts: { block: ScrollLogicalPosition; placed: () => boolean; onPlaced?: () => void },
) {
	const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	target.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: opts.block });
	const events = ['wheel', 'touchstart', 'keydown'] as const;
	let lastY = Number.NaN;
	let ticks = 0;
	let done = false;
	const finish = () => {
		if (done) return;
		done = true;
		clearInterval(timer);
		for (const t of events) removeEventListener(t, stop);
		opts.onPlaced?.();
	};
	const stop = () => finish();
	for (const t of events) addEventListener(t, stop, { passive: true });
	const timer = window.setInterval(() => {
		ticks++;
		const y = window.scrollY;
		const moving = y !== lastY;
		lastY = y;
		if (moving) {
			if (ticks > 30) finish(); // about 7 seconds: give up
			return;
		}
		if (opts.placed()) finish();
		else target.scrollIntoView({ behavior: 'auto', block: opts.block });
	}, 250);
}
