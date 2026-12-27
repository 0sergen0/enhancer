const { test } = require('node:test');
const assert = require('node:assert/strict');
const watch = require('./watch-stable-release.cjs');

function fixture(release, existing = false) {
  const calls = [];
  const missing = () => { throw Object.assign(new Error('Not found'), { status: 404 }); };
  const args = {
    github: { rest: { repos: {
      getLatestRelease: async () => release ? { data: release } : missing(),
      getReleaseByTag: async () => existing ? { data: {} } : missing(),
      createRelease: async payload => { calls.push(payload); return { data: { html_url: 'https://github.com/0sergen0/enhancer/releases/tag/v5.6.0' } }; },
    } } },
    context: { repo: { owner: '0sergen0', repo: 'enhancer' } },
    core: { info() {}, summary: { addHeading() { return this; }, addLink() { return this; }, async write() {} } },
    runGit: (...args) => calls.push(args),
  };
  return { args, calls };
}

for (const release of [
  null,
  { tag_name: 'canary-5.5.0.19', prerelease: true },
  { tag_name: 'v5.6.0', prerelease: true },
  { tag_name: 'v5.6.0', draft: true },
  { tag_name: 'v5.6.0-rc.1' },
  { tag_name: 'canary-5.5.0.18' },
]) {
  test(`does not announce ${JSON.stringify(release)}`, async () => {
    const { args, calls } = fixture(release);
    await watch(args);
    assert.deepEqual(calls, []);
  });
}

test('does not announce the same stable release twice', async () => {
  const { args, calls } = fixture({ tag_name: 'v5.6.0' }, true);
  await watch(args);
  assert.deepEqual(calls, []);
});

test('mirrors the upstream tag and publishes only the latest stable release', async () => {
  const { args, calls } = fixture({ tag_name: 'v5.6.0', prerelease: false, draft: false });
  await watch(args);
  assert.equal(calls.length, 3);
  assert.deepEqual(calls[0][1], ['fetch', '--no-tags', 'https://github.com/enhancer-app/enhancer.git', 'refs/tags/v5.6.0:refs/tags/v5.6.0']);
  assert.deepEqual(calls[1][1], ['push', 'origin', 'refs/tags/v5.6.0']);
  assert.equal(calls[2].prerelease, false);
  assert.equal(calls[2].tag_name, 'v5.6.0');
  assert.match(calls[2].body, /https:\/\/github.com\/enhancer-app\/enhancer\/releases\/tag\/v5.6.0/);
});

test('does not treat API permission failures as missing releases', async () => {
  const { args, calls } = fixture({ tag_name: 'v5.6.0' });
  args.github.rest.repos.getReleaseByTag = async () => { throw Object.assign(new Error('Forbidden'), { status: 403 }); };
  await assert.rejects(watch(args), { status: 403 });
  assert.deepEqual(calls, []);
});
