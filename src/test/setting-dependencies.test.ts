import { expect, test } from "bun:test";
import { followsSettings } from "$shared/module/helpers/common-setting-definitions.ts";
import { GLOBAL_DEFAULT_SETTINGS } from "$shared/settings/global-settings.constants.ts";
import { groupSettings, isSettingDisabled } from "$shared/utils/setting-dependencies.utils.ts";
import type { SettingNode } from "$types/shared/components/settings.component.types.ts";
import type { GlobalSettings } from "$types/shared/settings/global-settings.types.ts";

const definitions = followsSettings<GlobalSettings>("follows");

function isSiteDisabled(sync: boolean, display: boolean) {
	const site = definitions.find(({ id }) => id === "followsDisplayPlatform")!;
	return isSettingDisabled(site, definitions, {
		...GLOBAL_DEFAULT_SETTINGS,
		crossPlatformFollowsSyncEnabled: sync,
		crossPlatformFollowsDisplayEnabled: display,
	});
}

test("nests both fork toggles and the upstream site selector under merged follows", () => {
	function settingsTree({ setting, children }: SettingNode<GlobalSettings>): unknown {
		return children.length ? [setting.id, children.map(settingsTree)] : setting.id;
	}
	const groups = groupSettings(definitions, true).map((group) =>
		group.kind === "card" ? group.items.map(settingsTree) : group.item.id,
	);
	expect(groups).toEqual([
		[
			[
				"crossPlatformFollowsSyncEnabled",
				[
					[
						"crossPlatformFollowsDisplayEnabled",
						["compactLeftPanelEnabled", "autoExtendSidebarEnabled", "followsDisplayPlatform"],
					],
					"followsHomeEnabled",
				],
			],
		],
	]);
});

test("disables a setting when any toggle above it is off", () => {
	expect(isSiteDisabled(true, true)).toBe(false);
	expect(isSiteDisabled(true, false)).toBe(true);
	expect(isSiteDisabled(false, true)).toBe(true);
});
