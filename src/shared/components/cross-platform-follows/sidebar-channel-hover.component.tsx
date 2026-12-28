import { ChannelTooltipContent } from "$shared/components/cross-platform-follows/channel-tooltip.component.tsx";
import { TooltipPopover } from "$shared/components/tooltip/tooltip.component.tsx";
import type {
	SidebarChannel,
	SidebarChannelHoverProps,
} from "$types/shared/components/cross-platform-follows.component.types.ts";
import { useCallback, useEffect, useState } from "preact/hooks";

const HOVER_DELAY_MS = 400;

export function SidebarChannelHoverComponent({
	rowSelector,
	readChannel,
	resolvePreviewUrl,
}: SidebarChannelHoverProps) {
	const [hover, setHover] = useState<{ row: HTMLElement; channel: SidebarChannel; now: number } | null>(null);

	const close = useCallback(() => setHover(null), []);

	useEffect(() => {
		let current: HTMLElement | null = null;
		let timer: number | undefined;
		const update = (row: HTMLElement | null) => {
			if (row === current) return;
			current = row;
			window.clearTimeout(timer);
			setHover(null);
			if (!row) return;
			timer = window.setTimeout(() => {
				const channel = row.isConnected && document.hasFocus() ? readChannel(row) : null;
				if (channel && current === row) setHover({ row, channel, now: Date.now() });
			}, HOVER_DELAY_MS);
		};
		const handleMove = (event: MouseEvent) => {
			if ((!event.movementX && !event.movementY) || document.hidden || !document.hasFocus()) return;
			const target = event.target instanceof Element ? event.target : null;
			update(target?.closest<HTMLElement>(rowSelector) ?? null);
		};
		const handleOut = (event: MouseEvent) => {
			const next = event.relatedTarget instanceof Element ? event.relatedTarget.closest(rowSelector) : null;
			if (next !== current) update(null);
		};
		const handleDown = (event: MouseEvent) => {
			if (event.button === 1) return;
			window.clearTimeout(timer);
			setHover(null);
		};
		const resetHover = () => update(null);
		document.addEventListener("mousemove", handleMove, true);
		document.addEventListener("mouseout", handleOut, true);
		document.addEventListener("mousedown", handleDown, true);
		document.addEventListener("visibilitychange", resetHover);
		window.addEventListener("blur", resetHover);
		window.addEventListener("focus", resetHover);
		return () => {
			window.clearTimeout(timer);
			document.removeEventListener("mousemove", handleMove, true);
			document.removeEventListener("mouseout", handleOut, true);
			document.removeEventListener("mousedown", handleDown, true);
			document.removeEventListener("visibilitychange", resetHover);
			window.removeEventListener("blur", resetHover);
			window.removeEventListener("focus", resetHover);
		};
	}, [rowSelector, readChannel]);

	if (!hover) return null;
	return (
		<TooltipPopover
			anchor={hover.row}
			position="right"
			onClose={close}
			content={<ChannelTooltipContent channel={hover.channel} now={hover.now} resolvePreviewUrl={resolvePreviewUrl} />}
		/>
	);
}
