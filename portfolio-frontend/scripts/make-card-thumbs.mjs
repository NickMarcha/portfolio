// Makes the project-card thumbnails and their ThumbHash placeholders.
//
// The site uses Astro's passthrough image service, so card images are resized here
// instead: a 720px-wide WebP per card (cards are 180px tall and at most ~400px wide,
// so 720 covers 2x screens), plus a ThumbHash, a ~25-byte blurred preview that the
// card shows until the real image arrives.
//
// Run after adding or changing a card image:  npm run make-card-thumbs
// Then add new slugs to projectCardThumbs in src/data/projectImages.ts.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { rgbaToThumbHash } from "thumbhash";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "src/assets/images/thumbs");
const hashFile = path.join(root, "src/data/cardThumbHashes.json");

// slug -> source image, relative to portfolio-frontend/
const CARDS = {
	inkypen: "src/assets/images/inkypen.jpg",
	bragi: "public/images/bragi/dashboard.webp",
	"d-scribe": "public/images/d-scribe/session.webp",
	kriskogram: "src/assets/images/Kriskogram.png",
	"oslo-on-two-wheels": "src/assets/images/OsloOnTwoWheels.png",
	"bachelors-project": "src/assets/images/xvYLPXT.png",
	games: "src/assets/images/UgyJk8U.png",
	badlands: "src/assets/images/Wxuam7W.png",
	"school-assignments": "src/assets/images/9gFfLAO.png",
	"raffle-dashboard": "public/images/raffle/raffle-pagea.webp",
	"seeing-data": "src/assets/images/seeing-data.png",
};

fs.mkdirSync(outDir, { recursive: true });
const hashes = {};
for (const [slug, rel] of Object.entries(CARDS)) {
	const src = path.join(root, rel);
	const out = path.join(outDir, `${slug}.webp`);
	await sharp(src).resize({ width: 720, withoutEnlargement: true }).webp({ quality: 80 }).toFile(out);

	// ThumbHash wants RGBA at most 100x100.
	const { data, info } = await sharp(src)
		.resize(100, 100, { fit: "inside" })
		.ensureAlpha()
		.raw()
		.toBuffer({ resolveWithObject: true });
	hashes[slug] = Buffer.from(rgbaToThumbHash(info.width, info.height, data)).toString("base64");
	console.log(`${slug}: ${(fs.statSync(out).size / 1024).toFixed(1)} KB, hash ${hashes[slug].length} chars`);
}
fs.writeFileSync(hashFile, JSON.stringify(hashes, null, "\t") + "\n");
