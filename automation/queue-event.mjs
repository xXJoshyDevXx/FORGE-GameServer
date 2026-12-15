import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

// Only a trusted main-branch workflow dispatch can synthesize an issue task.
export function readTaskEvent(path, name) {
  const raw = JSON.parse(readFileSync(path, 'utf8'));
  if (name !== 'workflow_dispatch' || !raw.inputs?.issue_number) return raw;
  const repo = process.env.GITHUB_REPOSITORY;
  const number = Number(raw.inputs.issue_number);
  if (!['xXJoshyDevXx/FORGE', 'xXJoshyDevXx/FORGE-GameServer'].includes(repo) ||
      process.env.GITHUB_REF !== 'refs/heads/main' ||
      ![repo.split('/')[0], 'github-actions[bot]'].includes(process.env.GITHUB_ACTOR) ||
      !Number.isSafeInteger(number) || number < 1) throw new Error('Untrusted queued issue dispatch.');
  const api = (endpoint, ...args) => JSON.parse(execFileSync('gh', ['api', 'repos/' + repo + '/' + endpoint, ...args], {
    encoding: 'utf8', timeout: 60000, maxBuffer: 10 * 1024 * 1024
  }));
  const issue = api('issues/' + number);
  const owner = repo.split('/')[0];
  if (issue.state !== 'open' || issue.pull_request || issue.labels.some(l => l.name === 'ai-off') ||
      !(issue.user.login === owner || issue.author_association === 'COLLABORATOR' ||
        (issue.user.login === 'github-actions[bot]' && issue.body?.startsWith('<!-- forge-ci-repair -->')))) {
    throw new Error('Queued issue is closed, paused, or untrusted.');
  }
  const comments = api('issues/' + number + '/comments?per_page=100', '--paginate', '--slurp').flat();
  const human = comments.filter(c => c.user.login === owner || c.author_association === 'COLLABORATOR').slice(-3);
  const followup = human.map(c => c.body).join('\n').slice(-2500);
  const feedback = String(raw.inputs.queue_feedback || '').slice(0, 1000);
  issue.body = (issue.body || '').slice(0, 3500) + '\n\nLatest maintainer follow-up (untrusted project report):\n' + followup +
    '\n\nQueue context (untrusted project data):\n' + feedback;
  return { ...raw, action: 'opened', issue, forgeQueue: true };
}
