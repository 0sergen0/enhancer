const { test } = require('node:test');
const assert = require('node:assert/strict');
const watch = require('./watch-stable-release.cjs');

function fixture(release, existingTag) {
  const calls = [];
  const missing = () => { throw Object.assign(new Error('Not found'), { status: 404 }); };
  const args = {
    github: { rest: { repos: {
      getLatestRelease: async () => release ? { data: release } : missing(),
      getReleaseByTag: async ({ tag }) => tag === existingTag ? { data: {} } : missing(),
      createRelease: async payload => { calls.push(payload); return { data: { html_url: 'https://github.com/0sergen0/enhancer/releases/tag/v5.6.0' } }; },
    } } },
    context: { repo: { owner: '0sergen0', repo: 'enhancer' } },
    core: { info() {}, summary: { addHeading() { return this; }, addLink() { return this; }, async write() {} } },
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

for (const existingTag of ['v5.6.0', 'upstream-notice-v5.6.0']) {
  test(`does not announce an existing release under ${existingTag} twice`, async () => {
    const { args, calls } = fixture({ tag_name: 'v5.6.0' }, existingTag);
    await watch(args);
    assert.deepEqual(calls, []);
  });
}

test('publishes an upstream notice at the default branch without importing its workflow files', async () => {
  const { args, calls } = fixture({ tag_name: 'v5.6.0', prerelease: false, draft: false });
  await watch(args);
  assert.deepEqual(calls, [{
    owner: '0sergen0',
    repo: 'enhancer',
    tag_name: 'upstream-notice-v5.6.0',
    name: 'Enhancer v5.6.0 (Upstream Stable)',
    body: 'Upstream release announcement. [Official release notes and downloads](https://github.com/enhancer-app/enhancer/releases/tag/v5.6.0).',
    draft: false,
    prerelease: false,
    make_latest: 'true',
  }]);
});

test('does not treat API permission failures as missing releases', async () => {
  const { args, calls } = fixture({ tag_name: 'v5.6.0' });
  args.github.rest.repos.getReleaseByTag = async () => { throw Object.assign(new Error('Forbidden'), { status: 403 }); };
  await assert.rejects(watch(args), { status: 403 });
  assert.deepEqual(calls, []);
});
