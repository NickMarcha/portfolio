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
import thumbInkypen from "../assets/images/thumbs/inkypen.webp";
import thumbKriskogram from "../assets/images/thumbs/Kriskogram.webp";
import thumbOslo from "../assets/images/thumbs/OsloOnTwoWheels.webp";
import thumbXvYLPXT from "../assets/images/thumbs/xvYLPXT.webp";
import thumbUgyJk8U from "../assets/images/thumbs/UgyJk8U.webp";
import thumbWxuam7W from "../assets/images/thumbs/Wxuam7W.webp";
import thumb9gFfLAO from "../assets/images/thumbs/9gFfLAO.webp";
import thumbRaffle from "../assets/images/thumbs/raffle-dashboard.webp";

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

const pathToResolvedSrc: Record<string, string> = {
	"/icon-me.png": iconMe.src,
	"/inkypen.jpg": inkypen.src,
	"/Kriskogram.png": Kriskogram.src,
	"/OsloOnTwoWheels.png": OsloOnTwoWheels.src,
	"/images/xvYLPXT.png": xvYLPXT.src,
	"/images/UgyJk8U.png": UgyJk8U.src,
	"/images/Wxuam7W.png": Wxuam7W.src,
	"/images/9gFfLAO.png": ninegFfLAO.src,
	"/images/dovre-kamikaze.png": dovreKamikaze.src,
};

export function getProjectCardImage(project: IProjectData): string {
	return projectCardAssets[project.slug]?.src ?? project.short.image;
}

/**
 * Card-sized thumbnails for the project grid: 720px-wide WebP copies of the card images
 * (cards are 180px tall and at most about 400px wide). The site uses Astro's passthrough
 * image service, so these are made ahead of time; regenerate one when its source changes.
 * The pixel-art bio icon has no thumbnail so it stays crisp.
 */
const projectCardThumbs: Record<string, ImageMetadata> = {
	inkypen: thumbInkypen,
	kriskogram: thumbKriskogram,
	"oslo-on-two-wheels": thumbOslo,
	"bachelors-project": thumbXvYLPXT,
	games: thumbUgyJk8U,
	badlands: thumbWxuam7W,
	"school-assignments": thumb9gFfLAO,
	"raffle-dashboard": thumbRaffle,
};

export function getProjectCardThumb(project: IProjectData): string {
	return projectCardThumbs[project.slug]?.src ?? getProjectCardImage(project);
}

export function resolveCarouselItemSrc(src: string): string {
	return pathToResolvedSrc[src] ?? src;
}

export function resolveCarouselItems(items: CarouselItem[]): CarouselItem[] {
	return items.map((item) => {
		if (item.type === "image" && item.src.startsWith("/")) {
			return { ...item, src: resolveCarouselItemSrc(item.src) };
		}
		return item;
	});
}
