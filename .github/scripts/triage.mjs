// ae-triage: label an auto-report and fold a repeat into the open Issue with the same fingerprint.
// The Issue body is untrusted text from anyone: it is only matched with regexes here, never run or
// passed to a shell. Headings are the field labels of auto-report.yml and auto-report-zh-tw.yml.
const FINGERPRINT = /^###\s*Fingerprint\s*\n+\s*(fp:[0-9a-f]{8})\s*$/m;
const ERROR = /^###\s*(?:Error|錯誤碼)\s*\n+\s*[A-Z][A-Z0-9_]*\s*\(([a-z0-9]+(?:-[a-z0-9]+)*)\)\s*$/m;
const TYPE = /^###\s*(?:Type|類型)\s*\n+\s*(bug|how-to|question)\s*$/m;
const VERSION = /^VERSION\s+(\d+)\.(\d+)/m;

export function parse(body) {
  const text = String(body ?? "").replace(/\r\n/g, "\n");
  const version = text.match(VERSION);
  return {
    fingerprint: text.match(FINGERPRINT)?.[1] ?? null,
    labels: [
      text.match(TYPE) && `type:${text.match(TYPE)[1]}`,
      text.match(ERROR) && `component:${text.match(ERROR)[1]}`,
      version && `v${version[1]}.${version[2]}`,
    ].filter(Boolean),
  };
}

// ponytail: lists every open ae-auto Issue each time; a search index only if that list grows past a few hundred.
export default async function triage({ github, context }) {
  const { owner, repo } = context.repo;
  const issue = context.payload.issue;
  const { fingerprint, labels } = parse(issue.body);
  if (labels.length) await github.rest.issues.addLabels({ owner, repo, issue_number: issue.number, labels });
  if (!fingerprint) return;
  const open = await github.paginate(github.rest.issues.listForRepo, { owner, repo, state: "open", labels: "ae-auto", per_page: 100 });
  const first = open
    .filter((other) => other.number !== issue.number && !other.pull_request && parse(other.body).fingerprint === fingerprint)
    .sort((a, b) => a.number - b.number)[0];
  if (!first) return;
  await github.rest.issues.createComment({ owner, repo, issue_number: first.number, body: `Seen again: #${issue.number}` });
  await github.rest.issues.createComment({ owner, repo, issue_number: issue.number, body: `Same problem as #${first.number} (${fingerprint}); merged there.` });
  await github.rest.issues.addLabels({ owner, repo, issue_number: issue.number, labels: ["duplicate"] });
  await github.rest.issues.update({ owner, repo, issue_number: issue.number, state: "closed", state_reason: "not_planned" });
}
