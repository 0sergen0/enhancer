import TwitchModule from "$twitch/twitch.module.ts";
import type { TwitchModuleConfig } from "$types/shared/module/module.types.ts";

const ATTRIBUTE = "data-enhancer-compact-left-panel";
const COMPACT_AVATARS = `:root[${ATTRIBUTE}] body:not([data-ffz-source])`;
const COLLAPSED_SIDEBAR = ".side-nav--collapsed:not(.side-nav--hover-exp)";
const EXPANDED_NAV = `#side-nav:not(${COLLAPSED_SIDEBAR}, ${COLLAPSED_SIDEBAR} #side-nav)`;

const STYLE = `
	:root[${ATTRIBUTE}] .side-nav {
		width: 16rem;
		position: relative !important;
	}
	:root[${ATTRIBUTE}] ${COLLAPSED_SIDEBAR} {
		width: 4rem;
	}
	:root[${ATTRIBUTE}] ${EXPANDED_NAV} > div > div {
		padding-top: 4rem !important;
	}
	:root[${ATTRIBUTE}] ${EXPANDED_NAV} > div > div:has(> #enhancer-cross-platform-follows) {
		padding-top: 3rem !important;
	}
	:root[${ATTRIBUTE}] ${EXPANDED_NAV} .collapse-toggle {
		position: absolute !important;
		inset: 0.1rem 0.2rem auto auto !important;
	}
	:root[${ATTRIBUTE}] #side-nav :is(.followed-side-nav-header, .side-nav__title, .side-nav-header, .tw-channel-status-indicator) {
		display: none !important;
	}
	${COMPACT_AVATARS} #side-nav :is(.tw-image-avatar, .tw-avatar, .tw-halo),
	${COMPACT_AVATARS} #side-nav .tw-halo::before {
		border-radius: 0 !important;
	}
	:root[${ATTRIBUTE}] #side-nav .side-nav-card__link {
		height: 3.4rem;
		padding: 0 0.2rem !important;
	}
	:root[${ATTRIBUTE}] #side-nav .side-nav-card__link > * {
		height: 100%;
		margin: 0 !important;
	}
	:root[${ATTRIBUTE}] #side-nav [data-a-target="side-nav-card-metadata"] {
		margin-left: 0.2rem !important;
	}
	:root[${ATTRIBUTE}] #side-nav .side-nav-card__live-status {
		min-width: 0 !important;
		margin-left: 0 !important;
	}
	:root[${ATTRIBUTE}] #side-nav .side-nav-card__live-status > div > div > span {
		color: #ff8282 !important;
	}
	:root[${ATTRIBUTE}] #side-nav .side-nav-show-more-toggle__button {
		padding-block: 0 !important;
	}
	:root[${ATTRIBUTE}] #enhancer-cross-platform-follows > div > div:first-child {
		padding-top: 0 !important;
	}
	:root[${ATTRIBUTE}] #enhancer-cross-platform-follows [data-flip-key] {
		height: 34px !important;
		padding: 0 2px !important;
		gap: 2px !important;
	}
	${COMPACT_AVATARS} #enhancer-cross-platform-follows [data-flip-key] > div:first-child > img {
		border-radius: 0 !important;
	}
	:root[${ATTRIBUTE}] #enhancer-cross-platform-follows [data-flip-key] > div:nth-child(2) > span {
		font-size: 14px !important;
		line-height: 17px !important;
	}
	:root[${ATTRIBUTE}] #enhancer-cross-platform-follows [data-flip-key] > span {
		color: #ff8282 !important;
		font-size: 14px !important;
		line-height: 19px !important;
	}
	:root[${ATTRIBUTE}] #enhancer-cross-platform-follows [data-flip-key] > span > span {
		display: none !important;
	}
`;

export default class CompactLeftPanelModule extends TwitchModule {
	readonly config: TwitchModuleConfig = {
		name: "compact-left-panel",
		appliers: [
			{
				type: "event",
				event: "extension:settings-refresh",
				callback: () => this.applySetting(),
				key: "compact-left-panel-settings",
			},
		],
	};

	initialize(): void {
		this.commonUtils().createGlobalStyle(STYLE);
		this.applySetting();
	}

	private applySetting(): void {
		document.documentElement.toggleAttribute(ATTRIBUTE, this.globalSettings().compactLeftPanelEnabled);
	}
}
