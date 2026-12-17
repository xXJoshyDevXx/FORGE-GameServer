import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';

const repo = process.env.GITHUB_REPOSITORY;
const mode = process.env.FORGE_QUEUE_MODE;
const agent = mode === 'native' ? 'forge-gameserver-ai.yml' : 'forge-agent.yml';
const prefix = mode === 'native' ? /^forge-ai\/native-issue-(\d+)-\d+(?:-\d+)?$/ : /^forge-ai\/issue-(\d+)(?:-comment-\d+)?-\d+-\d+$/;
const active = run => run.status !== 'completed';
const failed = run => ['failure', 'cancelled', 'timed_out', 'startup_failure', 'action_required', 'stale'].includes(run.conclusion);
const age = run => Date.now() - Date.parse(run.updated_at || run.created_at);
const mins = n => n * 60000;
const label = 'forge-queued';
const waiting = 'forge-awaiting-verification';
const needsRepair = 'forge-needs-repair';
const repair = '<!-- forge-ci-repair -->';
const now = Date.now();

function gh(...args) {
  return execFileSync('gh', args, { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024, timeout: 120000 }).trim();
}
function api(path, ...args) {
  const result = gh('api', 'repos/' + repo + '/' + path, ...args);
  return result ? JSON.parse(result) : null;
}
function all(path) {
  return api(path, '--paginate', '--slurp').flat();
}
function runs(workflow, query = '') {
  return api('actions/workflows/' + workflow + '/runs?per_page=100' + query).workflow_runs;
}
function setLabel(item, name, present) {
  const has = item.labels?.some(l => l.name === name);
  if (has === present) return;
  try {
    if (present) api('issues/' + item.number + '/labels', '-X', 'POST', '-f', 'labels[]=' + name);
    else api('issues/' + item.number + '/labels/' + encodeURIComponent(name), '-X', 'DELETE');
  } catch (error) {
    if (!/HTTP 403|HTTP 404|Resource not accessible by integration/i.test(String(error.stderr || error.message))) throw error;
    note('Could not update label ' + name + ' on #' + item.number + '; retaining work in the open backlog instead.');
  }
}
function note(message) {
  console.log(message);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, '- ' + message + '\n');
}
function issueAllowed(i) {
  return !i.pull_request && !i.labels.some(l => l.name === 'ai-off') &&
    (i.user.login === repo.split('/')[0] || i.author_association === 'COLLABORATOR' ||
      (i.user.login === 'github-actions[bot]' && i.body?.startsWith(repair)));
}
function recentForIssue(runs, i) {
  return runs.filter(r => r.display_title === 'FORGE queued issue #' + i.number);
}
function retryDelay(count) {
  return mins([0, 15, 60, 360, 1440][Math.min(count, 4)]);
}
function retryAllowed(run) {
  return failed(run) && run.run_attempt < 3 && age(run) >= mins(run.run_attempt === 1 ? 15 : 45);
}
function retryRun(run) {
  const action = ['cancelled', 'startup_failure', 'action_required', 'stale'].includes(run.conclusion) ? 'rerun' : 'rerun-failed-jobs';
  api('actions/runs/' + run.id + '/' + action, '-X', 'POST');
  note('Requeued ' + run.name + ' run ' + run.id + ' (attempt ' + (run.run_attempt + 1) + '/3).');
}
function summary(run) {
  if (!run) return '';
  const jobs = api('actions/runs/' + run.id + '/jobs?per_page=100').jobs;
  return 'Previous CI run ' + run.id + ' (' + run.conclusion + '): ' +
    jobs.filter(j => failed(j)).map(j => j.name + ' / ' + (j.steps?.find(s => failed(s))?.name || j.conclusion)).join('; ');
}
function dispatch(issue, retry, feedback) {
  gh('workflow', 'run', agent, '--repo', repo, '--ref', 'main',
    '-f', 'issue_number=' + issue.number, '-f', 'queue_feedback=' + feedback.slice(0, 1000),
    '-f', 'queue_repair=' + String(retry));
  note('Dispatched issue #' + issue.number + ' from the durable queue.');
}

function main() {
  if (!['launcher', 'native'].includes(mode) || !['xXJoshyDevXx/FORGE', 'xXJoshyDevXx/FORGE-GameServer'].includes(repo)) throw new Error('Unexpected queue repository.');
  for (const [name, color, desc] of [[label, '0E8A16', 'Open work retained by FORGE recovery queue'],
    [waiting, 'FBCA04', 'A candidate passed CI; review or live verification is still required'],
    [needsRepair, 'B60205', 'Candidate rejected by review; requires a corrected proposal']]) {
    gh('label', 'create', name, '--repo', repo, '--color', color, '--description', desc, '--force');
  }

  const issuesEnabled = JSON.parse(gh('api', 'repos/' + repo)).has_issues;
  if (!issuesEnabled) note('Issue tracker is disabled. Open pull requests and build failures remain visible; automatic issue intake requires an enabled tracker.');
  const open = issuesEnabled ? all('issues?state=open&per_page=100') : [];
  const issues = open.filter(issueAllowed);
  for (const issue of issues) setLabel(issue, label, true);
  for (const issue of open.filter(i => !i.pull_request && i.labels.some(l => l.name === 'ai-off'))) {
    setLabel(issue, label, false);
    setLabel(issue, waiting, false);
  }
  const prs = all('pulls?state=open&per_page=100').filter(pr => pr.head.repo?.full_name === repo && pr.base.ref === 'main' &&
    (pr.user.login === repo.split('/')[0] || pr.user.login === 'github-actions[bot]'));
  for (const pr of prs) setLabel(pr, label, true);
  const proposals = runs(agent).filter(r => r.event === 'workflow_dispatch');
  const builds = runs('build.yml');
  note(issues.length + ' eligible unfinished issues; ' + prs.length + ' trusted open pull requests.');
  if (proposals.some(active) || builds.some(active)) {
    note('Work is already running or queued. Preserving backlog until a runner is free.');
    return;
  }

  // Recover the newest revision only; never publish an obsolete release.
  const mainSha = api('git/ref/heads/main').object.sha;
  const latestMain = runs('build.yml', '&branch=main&head_sha=' + mainSha).find(r => r.event !== 'pull_request');
  if (!latestMain) {
    gh('workflow', 'run', 'build.yml', '--repo', repo, '--ref', 'main');
    note('Queued missing build for current main revision ' + mainSha.slice(0, 7));
    return;
  }
  if (retryAllowed(latestMain)) { retryRun(latestMain); return; }
  if (failed(latestMain) && latestMain.run_attempt >= 3 && !issuesEnabled) {
    note('Current main build needs a code repair after three attempts, but issue tracking is disabled. Record this in the private project backlog: ' + latestMain.html_url);
  }
  if (failed(latestMain) && latestMain.run_attempt >= 3 && issuesEnabled) {
    const title = 'FORGE CI repair: ' + mainSha.slice(0, 12);
    const existing = all('issues?state=all&per_page=100').find(i => !i.pull_request && i.title === title && i.body?.startsWith(repair));
    if (!existing) {
      api('issues', '-X', 'POST', '-f', 'title=' + title, '-f',
        'body=' + repair + '\nThe latest main revision failed three build attempts. Fix the underlying failure instead of repeating the same build.\n' +
        summary(latestMain) + '\n' + latestMain.html_url, '-f', 'labels[]=' + label);
      note('Created a tracked CI repair issue for ' + mainSha.slice(0, 7));
      return;
    }
  }

  const candidates = [];
  for (const issue of issues) {
    const history = recentForIssue(proposals, issue);
    const last = history[0];
    const linked = prs.filter(pr => Number(prefix.exec(pr.head.ref)?.[1]) === issue.number)
      .sort((a, b) => b.number - a.number);
    const pr = linked[0];
    // Native drafts are already compiled before opening. Launcher drafts require CI on the exact head.
    const rejected = pr?.labels?.some(l => l.name === needsRepair);
    const build = pr && (builds.find(r => r.head_branch === pr.head.ref && r.head_sha === pr.head.sha) || runs('build.yml', '&branch=' + encodeURIComponent(pr.head.ref) + '&head_sha=' + pr.head.sha)[0]);
    if (pr && !build && !rejected) {
      candidates.push({ issue, priority: 0, run: () => {
        gh('workflow', 'run', 'build.yml', '--repo', repo, '--ref', pr.head.ref);
        note('Queued missing validation build for PR #' + pr.number);
      }});
      continue;
    }
    if (pr && !rejected && build && retryAllowed(build)) {
      candidates.push({ issue, priority: 0, run: () => retryRun(build) });
      continue;
    }
    if (pr && !rejected && build?.conclusion === 'success') {
      setLabel(issue, waiting, true);
      note('Issue #' + issue.number + ' retained: PR #' + pr.number + ' awaits review or live verification.');
      continue;
    }
    setLabel(issue, waiting, false);
    // A failed branch gets a fresh implementation attempt, not indefinite identical build retries.
    if (pr && !rejected && (!build || !failed(build) || build.run_attempt < 3)) continue;
    const comments = all('issues/' + issue.number + '/comments?per_page=100');
    const latestHuman = comments.filter(c => c.user.login === repo.split('/')[0] || c.author_association === 'COLLABORATOR').at(-1);
    const revised = Math.max(Date.parse(issue.created_at), Date.parse(latestHuman?.updated_at || issue.created_at));
    const recent = history.filter(r => Date.parse(r.created_at) >= revised && now - Date.parse(r.created_at) < mins(1440));
    // A repaired workflow on main must get a fresh dispatch, not a rerun of its old revision.
    const revisionAttempts = recent.filter(r => r.head_sha === mainSha).length;
    const freshRevision = last && failed(last) && last.head_sha && last.head_sha !== mainSha && revisionAttempts === 0;
    const delay = retryDelay(revisionAttempts);
    if (last && Date.parse(last.created_at) >= revised && age(last) < (freshRevision ? mins(5) : delay)) continue;
    // Bound retries even when main moves frequently: four per revision, eight per rolling day.
    if (revisionAttempts >= 4 || recent.length >= 8) { note('Issue #' + issue.number + ' retained; cooling down after repeated incomplete attempts.'); continue; }
    candidates.push({ issue, priority: last ? Date.parse(last.updated_at) : Date.parse(issue.created_at), run: () =>
      dispatch(issue, !!pr, pr ? summary(build) + '; previous draft #' + pr.number + (rejected ? ' was rejected by review.' : ' did not pass CI.') + ' Produce a corrected proposal from current main.' :
        last ? summary(last) + '; prior attempt did not finish the issue. Re-read current implementation and address remaining requirements.' :
        'Outstanding issue from the durable queue. Check current implementation before proposing changes.') });
  }

  // Standalone maintainer PRs remain visible and failed checks get bounded retries.
  for (const pr of prs.filter(p => !prefix.test(p.head.ref))) {
    const build = builds.find(r => r.head_branch === pr.head.ref && r.head_sha === pr.head.sha);
    if (build && retryAllowed(build)) candidates.push({ priority: 1, run: () => retryRun(build) });
    if (build?.conclusion === 'success') setLabel(pr, waiting, true);
    else setLabel(pr, waiting, false);
  }
  candidates.sort((a, b) => a.priority - b.priority);
  if (candidates.length) candidates[0].run();
  else note('No retry is due now. Incomplete issues remain queued; verification and cooldown are not completion.');
}
main();
