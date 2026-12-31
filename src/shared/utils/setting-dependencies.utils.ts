import type { RenderGroup, SettingDefinition, SettingNode } from "$types/shared/components/settings.component.types.ts";

export function groupSettings<T>(settings: SettingDefinition<T>[], nest: boolean): RenderGroup<T>[] {
	const groups: RenderGroup<T>[] = [];
	const toggles = new Map<PropertyKey, SettingNode<T>>();
	for (const setting of settings) {
		if (setting.hideInfo) {
			groups.push({ kind: "panel", item: setting });
			continue;
		}
		let last = groups[groups.length - 1];
		if (last?.kind !== "card") {
			last = { kind: "card", items: [] };
			groups.push(last);
			toggles.clear();
		}
		const dependency = setting.dependsOn;
		const parent = nest && dependency && (dependency.value ?? true) === true ? toggles.get(dependency.key) : undefined;
		const node: SettingNode<T> = { setting, children: [] };
		(parent?.children ?? last.items).push(node);
		if (setting.type === "toggle") toggles.set(setting.id, node);
	}
	return groups;
}

export function isSettingDisabled<T>(
	setting: SettingDefinition<T>,
	definitions: SettingDefinition<T>[],
	settings: T,
): boolean {
	const dependency = setting.dependsOn;
	if (!dependency) return false;
	if (settings[dependency.key as keyof T] !== (dependency.value ?? true)) return true;
	const parent = definitions.find((definition) => definition.id === dependency.key);
	return parent ? isSettingDisabled(parent, definitions, settings) : false;
}
