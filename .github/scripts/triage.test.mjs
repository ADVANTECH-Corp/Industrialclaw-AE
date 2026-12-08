// node .github/scripts/triage.test.mjs -- parse() on a body shaped like a submitted auto-report, and the fold.
import assert from "node:assert/strict";
import triage, { parse } from "./triage.mjs";

const body = (fp) => `### Type\n\nbug\n\n### 想做什麼 / Goal\n\n跑 Task\n\n### 環境 / Environment\n\n\`\`\`text\nVERSION 1.1.0\nBUILD_ID x\n\`\`\`\n\n### 錯誤碼 / Error\n\nTASK_TIMEOUT (task-manager)\n\n### Fingerprint\n\n${fp}\n`;
assert.deepEqual(parse(body("fp:1b80b933")), { fingerprint: "fp:1b80b933", labels: ["type:bug", "component:task-manager", "v1.1"] });
assert.deepEqual(parse("### Fingerprint\n\nfp:XYZ; rm -rf /\n"), { fingerprint: null, labels: [] });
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
