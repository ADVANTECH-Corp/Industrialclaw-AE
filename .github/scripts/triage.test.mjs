// node .github/scripts/triage.test.mjs -- parse() on a body shaped like a submitted auto-report, and the fold.
import assert from "node:assert/strict";
import triage, { parse } from "./triage.mjs";

const body = (fp) => `### Type\n\nbug\n\n### Goal\n\nRun a Task\n\n### Environment\n\n\`\`\`text\nVERSION 0.4.0-dev\nBUILD_ID x\n\`\`\`\n\n### Error\n\nTASK_TIMEOUT (task-manager)\n\n### Fingerprint\n\n${fp}\n`;
assert.deepEqual(parse(body("fp:1b80b933")), { fingerprint: "fp:1b80b933", labels: ["type:bug", "component:task-manager", "v0.4"] });
assert.deepEqual(parse("### Fingerprint\n\nfp:XYZ; rm -rf /\n"), { fingerprint: null, labels: [] });
const zh = "### 類型\n\nhow-to\n\n### 環境\n\n```text\nVERSION 1.2.3\n```\n\n### 錯誤碼\n\nUNKNOWN_ERROR (dashboard)\n\n### Fingerprint\n\nfp:0123abcd\n";
assert.deepEqual(parse(zh), { fingerprint: "fp:0123abcd", labels: ["type:how-to", "component:dashboard", "v1.2"] });
assert.deepEqual(parse(undefined), { fingerprint: null, labels: [] });

const calls = [];
const rest = new Proxy({}, { get: (_, name) => async (args) => calls.push([name, args]) });
const github = { rest: { issues: rest }, paginate: async () => [
  { number: 3, body: body("fp:1b80b933") }, { number: 5, body: body("fp:1b80b933") }, { number: 4, body: body("fp:00000000") }] };
await triage({ github, context: { repo: { owner: "o", repo: "r" }, payload: { issue: { number: 5, body: body("fp:1b80b933") } } } });
assert.deepEqual(calls.map(([name, a]) => [name, a.issue_number]),
  [["addLabels", 5], ["createComment", 3], ["createComment", 5], ["addLabels", 5], ["update", 5]]);
assert.equal(calls.at(-1)[1].state, "closed");

calls.length = 0;
await triage({ github, context: { repo: { owner: "o", repo: "r" }, payload: { issue: { number: 4, body: body("fp:00000000") } } } });
assert.deepEqual(calls.map(([name]) => name), ["addLabels"]);
console.log("ok: triage");
