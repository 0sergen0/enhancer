import type { SidebarChannel } from "$types/shared/components/cross-platform-follows.component.types.ts";

const PAGE_SIZE = 10;

export function getFollowsSidebarPage(channels: SidebarChannel[], pages: number, paused: boolean) {
	const live = channels.filter((channel) => channel.live);
	const pinnedLive = live.filter((channel) => channel.pinned).length;
	const collapsedSize = Math.max(PAGE_SIZE, pinnedLive);
	const baseSize = paused ? collapsedSize : live.length;
	const limit = baseSize + PAGE_SIZE * (pages - 1);
	const available = pages === 1 ? live : [...live, ...channels.filter((channel) => !channel.live)];
	const visible = available.slice(0, limit);
	const extraPages = Math.ceil(Math.max(0, visible.length - baseSize) / PAGE_SIZE);
	return {
		visible,
		canExpand: channels.length > visible.length,
		canCollapse: extraPages > 0 || (!paused && live.length > collapsedSize),
		collapsedPages: Math.max(1, extraPages),
		pausedAfterCollapse: paused || extraPages === 0,
	};
}
