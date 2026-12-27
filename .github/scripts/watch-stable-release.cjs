const { execFileSync } = require('node:child_process');

module.exports = async function watchStableRelease({ github, context, core, runGit = execFileSync }) {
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
  try {
    await github.rest.repos.getReleaseByTag({ ...context.repo, tag });
    core.info(`Already announced ${tag}.`);
    return;
  } catch (error) {
    if (error.status !== 404) throw error;
  }

  const source = `https://github.com/enhancer-app/enhancer/releases/tag/${tag}`;
  const body = [
    `Enhancer'ın yeni Latest kararlı sürümü: **${tag}**.`,
    '',
    `[Sürüm notları ve resmi indirmeler](${source})`,
    '',
    'Bu fork yalnızca Latest kararlı sürümleri bildirir. Canary, pre-release ve taslak sürümler bildirilmez.',
    'Kurulum dosyalarını yukarıdaki resmi sürüm bağlantısından indirin.',
  ].join('\n');

  runGit('git', ['fetch', '--no-tags', 'https://github.com/enhancer-app/enhancer.git', `refs/tags/${tag}:refs/tags/${tag}`], { stdio: 'pipe' });
  runGit('git', ['push', 'origin', `refs/tags/${tag}`], { stdio: 'pipe' });
  const { data: created } = await github.rest.repos.createRelease({
    ...context.repo,
    tag_name: tag,
    name: `Enhancer ${tag} — Latest kararlı sürüm`,
    body,
    draft: false,
    prerelease: false,
    make_latest: 'true',
  });
  core.info(`Announced ${tag}: ${created.html_url}`);
  await core.summary.addHeading('Latest stable release').addLink(tag, source).write();
};
