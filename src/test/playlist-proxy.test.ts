import { afterEach, expect, spyOn, test } from "bun:test";
import { fetchPlaylist } from "$shared/utils/playlist-proxy.frame.ts";

afterEach(() => {
	fetchMock.mockRestore();
});

let fetchMock: ReturnType<typeof spyOn<typeof globalThis, "fetch">>;

test("skips the cache for Kick playlists that vary their CORS headers by origin", async () => {
	const url = "https://test.playback.live-video.net/preview.m3u8";
	fetchMock = spyOn(globalThis, "fetch").mockResolvedValue(new Response("#EXTM3U"));

	expect((await fetchPlaylist(url)).data).toBe("#EXTM3U");
	expect(fetchMock).toHaveBeenCalledWith(url, { credentials: "omit", cache: "no-store" });
});

test("keeps the default cache policy for Twitch playlists", async () => {
	const url = "https://usher.ttvnw.net/preview.m3u8";
	fetchMock = spyOn(globalThis, "fetch").mockResolvedValue(new Response("#EXTM3U"));

	await fetchPlaylist(url);
	expect(fetchMock).toHaveBeenCalledWith(url, { credentials: "omit", cache: "default" });
});
