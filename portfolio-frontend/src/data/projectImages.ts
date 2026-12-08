import type { ImageMetadata } from "astro";
import type { CarouselItem, IProjectData } from "./projectData";

import iconMe from "../assets/images/icon-me.png";
import inkypen from "../assets/images/inkypen.jpg";
import Kriskogram from "../assets/images/Kriskogram.png";
import OsloOnTwoWheels from "../assets/images/OsloOnTwoWheels.png";
import xvYLPXT from "../assets/images/xvYLPXT.png";
import UgyJk8U from "../assets/images/UgyJk8U.png";
import Wxuam7W from "../assets/images/Wxuam7W.png";
import ninegFfLAO from "../assets/images/9gFfLAO.png";
import dovreKamikaze from "../assets/images/dovre-kamikaze.png";
import cardThumbHashes from "./cardThumbHashes.json";
import { getPublicImageSize } from "./imageSize";

// Made by scripts/make-card-thumbs.mjs, named by project slug.
const thumbFiles = import.meta.glob<{ default: ImageMetadata }>("../assets/images/thumbs/*.webp", { eager: true });

const projectCardAssets: Record<string, ImageMetadata> = {
	bio: iconMe,
	inkypen,
	kriskogram: Kriskogram,
	"oslo-on-two-wheels": OsloOnTwoWheels,
	"bachelors-project": xvYLPXT,
	games: UgyJk8U,
	badlands: Wxuam7W,
	"school-assignments": ninegFfLAO,
};

const pathToAsset: Record<string, ImageMetadata> = {
	"/icon-me.png": iconMe,
	"/inkypen.jpg": inkypen,
	"/Kriskogram.png": Kriskogram,
	"/OsloOnTwoWheels.png": OsloOnTwoWheels,
	"/images/xvYLPXT.png": xvYLPXT,
	"/images/UgyJk8U.png": UgyJk8U,
	"/images/Wxuam7W.png": Wxuam7W,
	"/images/9gFfLAO.png": ninegFfLAO,
	"/images/dovre-kamikaze.png": dovreKamikaze,
};

export function getProjectCardImage(project: IProjectData): string {
	return projectCardAssets[project.slug]?.src ?? project.short.image;
}

/**
 * Image for og:image / twitter:image. LinkedIn and Facebook don't reliably show WebP, so
 * projects whose card image is WebP have a JPEG made from it (1200px wide, q82, with sharp).
 */
export function getProjectShareImage(project: IProjectData): string {
	return project.short.ogImage ?? getProjectCardImage(project);
}

/**
 * Card-sized thumbnail for the project grid: a 720px-wide WebP made ahead of time by
 * `npm run make-card-thumbs` (the site's passthrough image service can't resize).
 * Falls back to the full image when a card has no thumbnail, such as the pixel-art bio
 * icon, which should stay crisp.
 */
export function getProjectCardThumb(project: IProjectData): string {
	return getCardThumbBySlug(project.slug) ?? getProjectCardImage(project);
}

/** Card thumbnail by slug, also for cards that aren't projects (the article card). */
export function getCardThumbBySlug(slug: string): string | undefined {
	return thumbFiles[`../assets/images/thumbs/${slug}.webp`]?.default.src;
}

/** ThumbHash (base64) of the card image; ProjectCard decodes it into a blurred preview. */
export function getProjectCardPlaceholder(project: IProjectData): string | undefined {
	return getCardPlaceholderBySlug(project.slug);
}

export function getCardPlaceholderBySlug(slug: string): string | undefined {
	return (cardThumbHashes as Record<string, string>)[slug];
}

export function resolveCarouselItemSrc(src: string): string {
	return pathToAsset[src]?.src ?? src;
}

/**
 * Points local carousel images at their built URL and adds their pixel size (from the
 * bundled asset, or read from public/), so each <img> gets width/height and the page
 * doesn't jump as images load.
 */
export function resolveCarouselItems<T extends CarouselItem>(items: T[]): T[] {
	return items.map((item) => {
		if (item.type !== "image" || !item.src.startsWith("/")) return item;
		const asset = pathToAsset[item.src];
		const size = item.width && item.height ? { width: item.width, height: item.height } : asset ?? getPublicImageSize(item.src);
		return {
			...item,
			src: asset?.src ?? item.src,
			...(size && { width: size.width, height: size.height }),
		};
	});
}
