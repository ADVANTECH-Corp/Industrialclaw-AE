// ae-publish: a closed Issue labelled `answered` becomes a docs/ page that every device searches
// within an hour. The page is the reporter's question (title, Goal) plus the last answer a
// maintainer wrote in the Issue. Only a maintainer can add the label, so they decide what is
// published; the reporter's text is still untrusted and only lands in frontmatter after cleaning.
// A maintainer is whoever can write to this repo. Not author_association: with the workflow's token a
// private org member reads as CONTRIBUTOR, and the first live answer (#3) was refused as no answer.
const MAINTAINER = new Set(["admin", "maintain", "write"]);

function section(body, ...names) {
  const text = String(body ?? "").replace(/\r\n/g, "\n");
  for (const name of names) {
    const found = text.match(new RegExp(`^###\\s*${name}\\s*\\n([\\s\\S]*?)(?=^###\\s|(?![\\s\\S]))`, "m"));
    const value = found?.[1].replace(/^```\w*\n|\n```\s*$/g, "").trim();
    if (value && value !== "_No response_") return value;
  }
  return "";
}

// One frontmatter value: one line, no list separator, no comment marker, no quotes or brackets.
const clean = (text, max = 120) => String(text).replace(/\s+/g, " ").replace(/,/g, "，").replace(/ #/g, " ＃")
  .replace(/[\[\]"'`]/g, "").replace(/-{3,}/g, "—").trim().slice(0, max);

export function render(issue, answer) {
  const error = section(issue.body, "Error", "錯誤碼").match(/^([A-Z][A-Z0-9_]*)\s*\(/);
  const code = error && error[1] !== "UNKNOWN_ERROR" ? error[1] : null;
  const version = section(issue.body, "Environment", "環境").match(/^VERSION\s+(\d+\.\d+\.\d+\S*)/m)?.[1];
  const title = clean(issue.title.replace(/^\[[A-Z][A-Z0-9_]*\]\s*/, "").replace(/\s*\([a-z0-9-]+\)\s*—\s*\S+\s*$/, ""));
  const asks = [...new Set([title, clean(section(issue.body, "Goal", "想做什麼"))].filter(Boolean))];
  const path = code ? `docs/known-issues/${code}-${issue.number}.md` : `docs/faq/issue-${issue.number}.md`;
  const meta = [`title: ${title}`, `category: ${code ? "錯誤碼" : "疑難排解"}`, `asks: [${asks.join(", ")}]`,
    code && `codes: [${code}]`, version && `applies_to: ">=${version}"`, code && `issue: ${issue.number}`].filter(Boolean);
  return { path, content: `---\n${meta.join("\n")}\n---\n# ${title}\n\n${answer.trim()}\n\nSource: #${issue.number}\n` };
}

export default async function publish({ github, context }) {
  const { owner, repo } = context.repo;
  const issue = context.payload.issue;
  const comments = await github.paginate(github.rest.issues.listComments, { owner, repo, issue_number: issue.number, per_page: 100 });
  const can = new Map();
  let answer;
  for (const comment of comments.filter((c) => c.user?.type !== "Bot").reverse()) {
    const username = comment.user.login;
    if (!can.has(username)) {
      const { data } = await github.rest.repos.getCollaboratorPermissionLevel({ owner, repo, username });
      can.set(username, MAINTAINER.has(data.permission));
    }
    if (can.get(username)) { answer = comment; break; }
  }
  const say = (body) => github.rest.issues.createComment({ owner, repo, issue_number: issue.number, body });
  if (!answer) return say("No maintainer answer to publish: write the answer as a comment, then remove and add `answered` again.");
  const { path, content } = render(issue, answer.body);
  let sha;
  try {
    const { data } = await github.rest.repos.getContent({ owner, repo, path });
    if (Buffer.from(data.content, "base64").toString("utf8") === content) return;
    sha = data.sha;
  } catch (error) {
    if (error.status !== 404) throw error;
  }
  await github.rest.repos.createOrUpdateFileContents({ owner, repo, path, sha, content: Buffer.from(content).toString("base64"),
    message: `docs: ${sha ? "update" : "add"} ${path} from #${issue.number}` });
  await say(`Published as [\`${path}\`](https://github.com/${owner}/${repo}/blob/main/${path}). Devices find it within an hour. `
    + "To change it, edit that file; a newer answer plus `answered` again also replaces it.");
}
