// "See Figure 1.1" links. The figure is often already on screen right under the
// link, and jumping it to the top of the page made readers lose their place. So:
// leave the page where it is when the figure is in view, scroll only when it isn't,
// and briefly outline the figure so it's clear which one was meant.

import { scrollToSettled } from './scroll-settle';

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

document.addEventListener('click', (e) => {
	if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
	const a = (e.target as Element).closest<HTMLAnchorElement>('.article a[href^="#fig-"]');
	if (!a) return;
	const fig = document.getElementById(a.hash.slice(1));
	if (!fig) return;
	e.preventDefault();
	history.pushState(null, '', a.hash);
	if (inView(fig)) flash(fig);
	else
		scrollToSettled(fig, {
			block: fig.offsetHeight <= window.innerHeight ? 'center' : 'start',
			placed: () => inView(fig),
			onPlaced: () => flash(fig),
		});
	// Move keyboard focus to the figure so Tab continues from there.
	if (!fig.hasAttribute('tabindex')) fig.setAttribute('tabindex', '-1');
	fig.focus({ preventScroll: true });
});
