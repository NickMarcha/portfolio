import { type Figure } from './lib';

// The story's title screen, with links to the live story. The dark map behind the title
// is CARTO's basemap on OpenStreetMap data, credited below.
const figure: Figure = {
	title: 'Oslo on Two Wheels',
	caption:
		'The title screen of the data story my team built about Oslo’s city bikes. Open it and judge it against the nested model yourself.',
	credit: 'Team project for INF252 at the University of Bergen. Basemap © OpenStreetMap contributors © CARTO.',
	mount(el) {
		const img = document.createElement('img');
		img.src = '/articles/seeing-data/17-2-oslo-on-two-wheels.png';
		img.width = 702;
		img.height = 590;
		img.loading = 'lazy';
		img.alt =
			'Title screen of the story: an orange kicker reading "Oslo Bysykkel, data story", the title "Oslo on Two Wheels" in large white serif type, the subtitle "Six years of city cycling: where people go, when they ride, and what the data reveals about life on Oslo’s streets", and three orange figures: over 10,000,000 trips taken, 292 stations, 6 years of data. A dark street map of Oslo sits behind the text.';
		img.style.cssText = 'display:block; width:100%; max-width:560px; height:auto; margin:0 auto; border-radius:6px;';

		const links = document.createElement('p');
		links.style.cssText = 'margin: 12px 0 0; display: flex; flex-wrap: wrap; justify-content: center; gap: 6px 20px;';
		for (const [text, href] of [
			['Read the live story', 'https://nickmarcha.github.io/INF252-Course-Project/visual-story/'],
			['Project page', 'https://portfolio.nickmarcha.com/projects/oslo-on-two-wheels/'],
		]) {
			const a = document.createElement('a');
			a.href = href;
			a.textContent = text;
			links.append(a);
		}
		el.append(img, links);
	},
};

export default figure;
