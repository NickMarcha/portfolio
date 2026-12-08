import type { TagId } from "./tags";

export type CarouselItem =
	| { type: "image"; src: string }
	| { type: "youtube"; videoId: string }
	| { type: "video"; src: string };

export interface IProjectData {
	slug: string;
	short: { image: string };
	long: { descriptionComponent: string; carouselItems: CarouselItem[] };
	tags: TagId[];
}

export const projectData: IProjectData[] = [
	{
		slug: "bio",
		short: { image: "/icon-me.png" },
		long: { descriptionComponent: "Bio", carouselItems: [] },
		tags: [2, 1, 0, 5, 6, 7, 8, 9, 39, 40, 10, 41, 42],
	},
	{
		slug: "inkypen",
		short: { image: "/inkypen.jpg" },
		long: {
			descriptionComponent: "InkyPen",
			carouselItems: [
				{ type: "video", src: "/video/inkypen-video-1.mp4" },
				{ type: "video", src: "/video/inkypen-video-2.mp4" },
				{ type: "image", src: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/681220/4115ec2ddf096633f73d020985a2bd3ecaad7c23/ss_4115ec2ddf096633f73d020985a2bd3ecaad7c23.600x338.jpg?t=1740484986" },
				{ type: "image", src: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/681220/1000bcd6cb8b70f2ba57e32ac9cc96213b1d9215/ss_1000bcd6cb8b70f2ba57e32ac9cc96213b1d9215.600x338.jpg?t=1740484986" },
				{ type: "image", src: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/681220/a2622806bcf8a7a0958e3e7abd949edb79968f4f/ss_a2622806bcf8a7a0958e3e7abd949edb79968f4f.600x338.jpg?t=1740484986" },
				{ type: "image", src: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/681220/00fa5e93039377669cb22c7b4b22bf59f06b2273/ss_00fa5e93039377669cb22c7b4b22bf59f06b2273.600x338.jpg?t=1740484986" },
			],
		},
		tags: [1, 0, 2, 3, 5, 6, 33, 34, 35, 16, 44, 45, 46, 43, 47, 48, 49],
	},
	{
		slug: "bragi",
		short: { image: "/images/bragi/dashboard.png" },
		long: {
			descriptionComponent: "",
			carouselItems: [
				{ type: "image", src: "/images/bragi/dashboard.png" },
				{ type: "image", src: "/images/bragi/kvm-layout.png" },
				{ type: "image", src: "/images/bragi/mobile.png" },
			],
		},
		tags: [8, 60, 56, 0, 1, 57, 58, 59, 61, 62, 41],
	},
	{
		slug: "d-scribe",
		short: { image: "/images/d-scribe/session.png" },
		long: {
			descriptionComponent: "",
			carouselItems: [
				{ type: "image", src: "/images/d-scribe/session.png" },
				{ type: "image", src: "/images/d-scribe/overview.png" },
			],
		},
		tags: [63, 64, 2, 3, 65, 66, 67],
	},
	{
		slug: "kriskogram",
		short: { image: "/Kriskogram.png" },
		long: {
			descriptionComponent: "Kriskogram",
			carouselItems: [
				{ type: "video", src: "/video/kriskogram-demo.mp4" },
			],
		},
		tags: [2, 13, 14, 15, 17, 18, 43, 51],
	},
	{
		slug: "oslo-on-two-wheels",
		short: { image: "/OsloOnTwoWheels.png" },
		long: {
			descriptionComponent: "Kriskogram",
			carouselItems: [
				{ type: "video", src: "/video/oslo-on-two-wheels.mp4" },
			],
		},
		tags: [52, 13, 53, 54, 3, 8, 55, 17],
	},
	{
		slug: "bachelors-project",
		short: { image: "/images/xvYLPXT.png" },
		long: {
			descriptionComponent: "BachelorsProject",
			carouselItems: [
				{ type: "youtube", videoId: "kBrzMsZ9Ka8" },
				{ type: "image", src: "/images/xvYLPXT.png" },
			],
		},
		tags: [19, 20, 21, 22, 23],
	},
	{
		slug: "raffle-dashboard",
		short: { image: "/images/raffle/raffle-pagea.webp" },
		long: {
			descriptionComponent: "RaffleDashboard",
			carouselItems: [
				{ type: "image", src: "/images/raffle/raffle-pagea.webp" },
				{ type: "image", src: "/images/raffle/home-page.webp" },
				{ type: "image", src: "/images/raffle/history-page.webp" },
				{ type: "image", src: "/images/raffle/stats.webp" },
				{ type: "image", src: "/images/raffle/raffle-pageb.webp" },
			],
		},
		tags: [11, 12, 24, 25, 26, 27],
	},
	{
		slug: "games",
		short: { image: "/images/UgyJk8U.png" },
		long: {
			descriptionComponent: "GameJams",
			carouselItems: [
				{ type: "youtube", videoId: "RrQcQ7Dxrbo" },
				{ type: "youtube", videoId: "jvdWtKLPFmc" },
				{ type: "image", src: "/images/dovre-kamikaze.png" },
			],
		},
		tags: [6, 29, 30, 31, 32, 50],
	},
	{
		slug: "badlands",
		short: { image: "/images/Wxuam7W.png" },
		long: {
			descriptionComponent: "BadlandsRP",
			carouselItems: [
				{ type: "image", src: "https://github.com/NickMarcha/BL-SmallProjects/raw/main/Media/blmap.gif" },
				{ type: "image", src: "https://github.com/NickMarcha/BL-SmallProjects/raw/main/Media/blledger.gif" },
				{ type: "image", src: "https://github.com/NickMarcha/BL-SmallProjects/raw/main/Media/blauction.png" },
			],
		},
		tags: [28, 36, 37],
	},
	{
		slug: "school-assignments",
		short: { image: "/images/9gFfLAO.png" },
		long: { descriptionComponent: "SchoolAssignments", carouselItems: [] },
		tags: [7, 3, 4, 38, 9, 13, 14, 15, 17],
	},
];
