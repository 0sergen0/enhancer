import type { SidebarChannel } from "$types/shared/components/cross-platform-follows.component.types.ts";

const PAGE_SIZE = 10;

export function getFollowsSidebarPage(channels: SidebarChannel[], pages: number, autoExtend: boolean, paused: boolean) {
	if (!autoExtend) {
		const pinnedCount = channels.filter((channel) => channel.pinned).length;
		return { channels: channels.slice(0, Math.max(PAGE_SIZE * pages, pinnedCount)), canShowLess: pages > 1 };
	}

	const live = channels.filter((channel) => channel.live);
	const pinnedLive = live.filter((channel) => channel.pinned).length;
	const collapsedSize = Math.max(PAGE_SIZE, pinnedLive);
	if (pages === 1) {
		return {
			channels: paused ? live.slice(0, collapsedSize) : live,
			canShowLess: !paused && live.length > collapsedSize,
		};
	}

	const limit = paused ? Math.max(PAGE_SIZE * pages, pinnedLive) : live.length + PAGE_SIZE * (pages - 1);
	const offline = channels.filter((channel) => !channel.live);
	return { channels: [...live, ...offline].slice(0, limit), canShowLess: true };
}
