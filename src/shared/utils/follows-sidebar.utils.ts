import type { SidebarChannel } from "$types/shared/components/cross-platform-follows.component.types.ts";

const PAGE_SIZE = 10;

export function getFollowsSidebarPage(channels: SidebarChannel[], pages: number, paused: boolean) {
	const live = channels.filter((channel) => channel.live);
	const pinnedLive = live.filter((channel) => channel.pinned).length;
	const collapsedSize = Math.max(PAGE_SIZE, pinnedLive);
	const limit = paused ? Math.max(PAGE_SIZE * pages, pinnedLive) : live.length + PAGE_SIZE * (pages - 1);
	const available = pages === 1 ? live : [...live, ...channels.filter((channel) => !channel.live)];
	const visible = available.slice(0, limit);
	return {
		visible,
		canExpand: channels.length > visible.length,
		canCollapse: pages > 1 || (!paused && live.length > collapsedSize),
	};
}
