// node .github/scripts/publish.test.mjs
import assert from "node:assert/strict";
import publish, { render } from "./publish.mjs";

const body = "### 類型\n\nbug\n\n### 想做什麼\n\n每天, 跑 [報表] #1\n\n### 環境\n\n```text\nVERSION 0.4.0-dev\nBUILD_ID x\n```\n\n### 錯誤碼\n\nTASK_TIMEOUT (task-manager)\n";
const known = render({ number: 7, title: "[TASK_TIMEOUT] Task 逾時 (task-manager) — 0.4.0-dev", body }, "把 timeout 調大。\n");
assert.equal(known.path, "docs/known-issues/TASK_TIMEOUT-7.md");
assert.equal(known.content, "---\ntitle: Task 逾時\ncategory: 錯誤碼\nasks: [Task 逾時, 每天， 跑 報表 ＃1]\ncodes: [TASK_TIMEOUT]\n"
  + "applies_to: \">=0.4.0-dev\"\nissue: 7\n---\n# Task 逾時\n\n把 timeout 調大。\n\nSource: #7\n");
const faq = render({ number: 8, title: "How do I add a model?\n---\ninjected: x", body: "### Goal\n\n_No response_\n" }, "Settings.");
assert.equal(faq.path, "docs/faq/issue-8.md");
assert.match(faq.content, /^---\ntitle: How do I add a model\? — injected: x\ncategory: 疑難排解\nasks: \[How do I add a model\? — injected: x\]\n---\n/);

const calls = [];
const rest = (name) => async (args) => { calls.push([name, args]); if (name === "getContent") throw Object.assign(new Error(), { status: 404 }); };
const github = { rest: { issues: { listComments: 0, createComment: rest("createComment") },
  repos: { getContent: rest("getContent"), createOrUpdateFileContents: rest("put"),
    getCollaboratorPermissionLevel: async ({ username }) => ({ data: { permission: username === "ae" ? "admin" : "read" } }) } },
  paginate: async () => [{ user: { login: "ae", type: "User" }, body: "old" },
    { user: { login: "ae", type: "User" }, body: "the answer" },
    { user: { login: "github-actions[bot]", type: "Bot" }, body: "Seen again" },
    { user: { login: "reporter", type: "User" }, body: "reporter's last word" }] };
await publish({ github, context: { repo: { owner: "o", repo: "r" }, payload: { issue: { number: 8, title: "Q", body: "" } } } });
assert.deepEqual(calls.map(([name]) => name), ["getContent", "put", "createComment"]);
assert.match(Buffer.from(calls[1][1].content, "base64").toString(), /\n\nthe answer\n/);
assert.equal(calls[1][1].sha, undefined);
console.log("ok: publish");
