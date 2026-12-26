import { isAllowedCredentialRequest } from "$shared/worker/credentials/credential.scopes.ts";
import { expect, test } from "bun:test";
import { fetchKickStatuses } from "$shared/worker/cross-platform-follows/cross-platform-follows.fetchers.ts";
import type { CredentialVault } from "$shared/worker/credentials/credential.vault.ts";

const channels = [
	{ login: "hidden", displayName: "Hidden", avatarUrl: null },
	{ login: "regular", displayName: "Regular", avatarUrl: null },
	{ login: "offline", displayName: "Offline", avatarUrl: null },
];

function makeVault(streams: unknown[], pages: unknown[]): CredentialVault {
	let page = 0;
	return {
		fetch: async (_kind: string, url: string) => ({
			ok: isAllowedCredentialRequest("kick:follows", url),
			response: Response.json(url.includes("/user/livestreams") ? streams : pages[page++]),
		}),
	} as unknown as CredentialVault;
}

test("reconciles native live statuses without duplicates", async () => {
	const pages = [
		{
			nextCursor: 20,
			channels: [
				{
					channel_slug: "hidden",
					user_username: "Hidden",
					profile_picture: null,
					is_live: true,
					viewer_count: 7,
					category_name: "Test",
					session_title: "Live",
				},
			],
		},
		{
			nextCursor: null,
			channels: [
				{ channel_slug: "hidden", user_username: "Hidden", profile_picture: null, is_live: true, viewer_count: 7 },
				{ channel_slug: "extra", user_username: "Extra", profile_picture: null, is_live: true },
				{ channel_slug: "offline", user_username: "Offline", profile_picture: null, is_live: false },
			],
		},
	];
	const result = await fetchKickStatuses(makeVault([], pages), channels);
	if (!result.ok) throw new Error("status fetch failed");
	expect(result.statuses.filter((status) => status.login === "hidden")).toHaveLength(1);
	expect(result.statuses.find((status) => status.login === "hidden")).toMatchObject({ live: true, viewers: 7 });
	expect(result.statuses.find((status) => status.login === "extra")).toMatchObject({ live: true });
	expect(result.statuses.find((status) => status.login === "offline")).toMatchObject({ live: false });
});

test("clears the fallback when the native channel goes offline", async () => {
	const pages = [
		{
			nextCursor: null,
			channels: [{ channel_slug: "hidden", user_username: "Hidden", profile_picture: null, is_live: false }],
		},
	];
	const result = await fetchKickStatuses(makeVault([], pages), channels);
	if (!result.ok) throw new Error("status fetch failed");
	expect(result.statuses.find((status) => status.login === "hidden")).toMatchObject({ live: false });
});
