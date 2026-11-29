// "See Figure 1.1" links. The figure is often already on screen right under the
// link, and jumping it to the top of the page made readers lose their place. So:
// leave the page where it is when the figure is in view, scroll only when it isn't,
// and briefly outline the figure so it's clear which one was meant.

const FLASH_MS = 1600;

function inView(el: HTMLElement) {
	const r = el.getBoundingClientRect();
	const vh = window.innerHeight;
	// A figure taller than the screen counts as in view when its top is on screen.
	return r.height <= vh ? r.top >= 0 && r.bottom <= vh : r.top >= 0 && r.top < vh * 0.5;
}

function flash(fig: HTMLElement) {
	fig.classList.remove('is-flash');
	void fig.offsetWidth; // restart the animation on repeat clicks
	fig.classList.add('is-flash');
	window.setTimeout(() => fig.classList.remove('is-flash'), FLASH_MS);
}

function goTo(fig: HTMLElement, behavior: ScrollBehavior) {
	fig.scrollIntoView({ behavior, block: fig.offsetHeight <= window.innerHeight ? 'center' : 'start' });
}

// Figures load lazily as the page scrolls past them, and each one that loads above
// the target pushes it further down. After the first scroll, re-check a few times and
// catch up, then flash the figure once it has stopped moving. Stop correcting as soon
// as the reader scrolls on their own.
function scrollThenFlash(fig: HTMLElement, smooth: boolean) {
	goTo(fig, smooth ? 'smooth' : 'auto');
	const events = ['wheel', 'touchstart', 'keydown'] as const;
	let n = 0;
	let flashed = false;
	const stop = () => {
		clearInterval(timer);
		for (const t of events) removeEventListener(t, stop);
		if (!flashed) flash(fig);
	};
	for (const t of events) addEventListener(t, stop, { passive: true });
	const timer = window.setInterval(() => {
		n++;
		if (n < 2) return; // let a smooth scroll finish first
		if (inView(fig)) {
			if (!flashed) {
				flashed = true;
				flash(fig);
			}
			if (n > 4) stop();
		} else if (n > 10) stop();
		else goTo(fig, 'auto');
	}, 350);
}

document.addEventListener('click', (e) => {
	if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
	const a = (e.target as Element).closest<HTMLAnchorElement>('.article a[href^="#fig-"]');
	if (!a) return;
	const fig = document.getElementById(a.hash.slice(1));
	if (!fig) return;
	e.preventDefault();
	history.pushState(null, '', a.hash);
	if (inView(fig)) flash(fig);
	else scrollThenFlash(fig, !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
	// Move keyboard focus to the figure so Tab continues from there.
	if (!fig.hasAttribute('tabindex')) fig.setAttribute('tabindex', '-1');
	fig.focus({ preventScroll: true });
});
