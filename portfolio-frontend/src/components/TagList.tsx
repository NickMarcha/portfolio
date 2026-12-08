"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { t } from "@/i18n";
import type { Locale } from "@/i18n";
import type { TagId } from "@/data/tags";
import { getTagLabel, getTagAliases } from "@/data/tags";
import {
	HoverCard,
	HoverCardContent,
	HoverCardTrigger,
} from "@/components/ui/hover-card";

interface TagListProps {
	tags: TagId[];
	lang: Locale;
	maxVisible?: number;
}

function openSearchWithTag(label: string, e: React.MouseEvent) {
	e.preventDefault();
	e.stopPropagation();
	window.dispatchEvent(
		new CustomEvent("open-search", { detail: { search: label } }),
	);
}

function TagButton({
	tagId,
	lang,
}: {
	tagId: TagId;
	lang: Locale;
}) {
	const label = getTagLabel(tagId);
	const aliases = getTagAliases(tagId);
	const hasAliases = aliases.length > 0;

	const button = (
		<button
			type="button"
			onClick={(e) => openSearchWithTag(label, e)}
			className="tag"
		>
			<span className="tag-hash">#</span>
			<span className="tag-label">{label}</span>
		</button>
	);

	if (hasAliases) {
		const aliasesText = t("tagsSearchableAs", lang).replace(
			"{aliases}",
			aliases.join(", "),
		);
		return (
			<HoverCard openDelay={200} closeDelay={100}>
				<HoverCardTrigger asChild>{button}</HoverCardTrigger>
				<HoverCardContent
					align="start"
					side="top"
					className="w-auto max-w-xs p-2 text-sm text-muted-foreground"
				>
					{aliasesText}
				</HoverCardContent>
			</HoverCard>
		);
	}

	return button;
}

export function TagList({ tags, lang, maxVisible = 3 }: TagListProps) {
	const [expanded, setExpanded] = useState(false);
	// How many of the first maxVisible tags fit on the collapsed row next to "N more".
	const [fit, setFit] = useState(maxVisible);
	const wrapRef = useRef<HTMLDivElement>(null);
	const listRef = useRef<HTMLUListElement>(null);
	const moreRef = useRef<HTMLButtonElement>(null);

	const visibleTags = expanded ? tags : tags.slice(0, maxVisible);
	const shown = expanded ? tags.length : Math.min(fit, visibleTags.length);
	const hiddenCount = tags.length - shown;
	const showMoreButton = !expanded && hiddenCount > 0;

	// A tag that only half fits would sit under the "N more" button: a sliver on screen
	// and an overlapping tap target. Hide tags that don't fully fit and count them in
	// "N more" instead. Hidden tags stay laid out (absolutely) so they can be measured.
	useLayoutEffect(() => {
		if (expanded) return;
		const wrap = wrapRef.current;
		const list = listRef.current;
		if (!wrap || !list) return;
		const measure = () => {
			const gap = Number.parseFloat(getComputedStyle(list).columnGap) || 0;
			const wrapGap = Number.parseFloat(getComputedStyle(wrap).columnGap) || 0;
			const more = moreRef.current ? moreRef.current.offsetWidth + wrapGap : 0;
			const avail = wrap.clientWidth - more;
			let used = 0;
			let n = 0;
			for (const li of Array.from(list.children) as HTMLElement[]) {
				const next = used + (n ? gap : 0) + li.offsetWidth;
				if (next > avail) break;
				used = next;
				n++;
			}
			setFit(Math.max(1, n));
		};
		measure();
		const ro = new ResizeObserver(measure);
		ro.observe(wrap);
		document.fonts?.ready.then(measure);
		return () => ro.disconnect();
	}, [expanded, showMoreButton]);

	if (tags.length === 0) return null;

	return (
		<div className="tag-list-wrapper" data-expanded={expanded} ref={wrapRef}>
			<ul className="tag-list" ref={listRef}>
				{visibleTags.map((tagId, i) => (
					<li
						key={`${tagId}-${i}`}
						style={!expanded && i >= shown ? { position: "absolute", visibility: "hidden", left: 0, top: 0 } : undefined}
					>
						<TagButton tagId={tagId} lang={lang} />
					</li>
				))}
			</ul>
			{showMoreButton && (
				<button
					ref={moreRef}
					type="button"
					onClick={(e) => {
						e.preventDefault();
						e.stopPropagation();
						setExpanded(true);
					}}
					className="tag tag-more"
				>
					{t("tagsMore", lang).replace("{count}", String(hiddenCount))}
				</button>
			)}
		</div>
	);
}
