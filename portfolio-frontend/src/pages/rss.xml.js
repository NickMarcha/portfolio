import rss from '@astrojs/rss';
import { SITE_DESCRIPTION, SITE_TITLE } from '../consts';

// The feed lists the articles. (It used to list the Astro starter's sample blog posts.)
const ARTICLES = [
	{
		title: 'Seeing data: a long, plain-language guide to visualization',
		description:
			'What visualization is and how it works, from bar charts and color scales to volume rendering and flow, based on my visualization course work at the University of Bergen.',
		link: '/articles/seeing-data/',
		pubDate: new Date('2026-12-08'),
	},
];

export async function GET(context) {
	return rss({
		title: SITE_TITLE,
		description: SITE_DESCRIPTION,
		site: context.site,
		items: ARTICLES,
	});
}
