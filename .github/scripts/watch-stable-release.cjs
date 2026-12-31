module.exports = async function watchStableRelease({ github, context, core }) {
  const upstream = { owner: 'enhancer-app', repo: 'enhancer' };
  let release;
  try {
    ({ data: release } = await github.rest.repos.getLatestRelease(upstream));
  } catch (error) {
    if (error.status !== 404) throw error;
    core.info('No latest stable release exists.');
    return;
  }

  if (release.draft || release.prerelease || !/^v?\d+\.\d+\.\d+$/.test(release.tag_name)) {
    core.info('Ignoring a draft, pre-release or non-stable version tag.');
    return;
  }

  const tag = release.tag_name;
  const noticeTag = `upstream-notice-${tag}`;
  for (const existingTag of [noticeTag, tag]) {
    try {
      await github.rest.repos.getReleaseByTag({ ...context.repo, tag: existingTag });
      core.info(`Already announced ${tag}.`);
      return;
    } catch (error) {
      if (error.status !== 404) throw error;
    }
  }

  const source = `https://github.com/enhancer-app/enhancer/releases/tag/${tag}`;
  const body = `Upstream release announcement. [Official release notes and downloads](${source}).`;

  const { data: created } = await github.rest.repos.createRelease({
    ...context.repo,
    tag_name: noticeTag,
    name: `Enhancer ${tag} (Upstream Stable)`,
    body,
    draft: false,
    prerelease: false,
    make_latest: 'true',
  });
  core.info(`Announced ${tag}: ${created.html_url}`);
  await core.summary.addHeading('Latest stable release').addLink(tag, source).write();
};
