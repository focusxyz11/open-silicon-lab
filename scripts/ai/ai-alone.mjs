// AI · the AI-alone test (weekly, and by hand for one edge): the lab's standard says "a challenge an AI can finish alone is
// a trick: a real one still needs a person's judgment" (CLAUDE.md, the key concepts). Nothing checked that. This job takes
// one judged edge of the frontier (a puzzle, a front, a machine, a niche, a need, a switch, a part of the plan), lets an
// agent that only has the open port try to beat the field's best with no person, and reports what happened:
//   - won quickly (few calls, or by pushing one setting to its end): a "[Task] AI alone: …" issue, so a shift gives the
//     challenge a real trade-off (a dial's position never counts, #668);
//   - not won: a line in the month's report, with the agent's best as the bar a person has to beat.
// It is neutral because it did not build the challenge, and it only reads: the port's propose_* and submit_* tools
// return an entry to send, they never write the ledger. Owner, 8 December 2026 (#998, docs/WORKFLOW.md).
import { agent, mcp, askJsonOr, MODELS, issue, openIssueTitles, gh, REPO, month, summary } from './lib.mjs';

const JUDGED = ['puzzle', 'front', 'switch', 'machine', 'niche', 'need', 'plan'];
const port = await mcp();
const frontier = JSON.parse((await port.call('frontier', {})).content[0].text);
const edges = frontier.edges.filter(e => JUDGED.includes(e.kind) && e.tool !== 'list_plan');
if (!edges.length) { port.close(); summary(['No judged edge on the frontier.']); process.exit(0); }

// one edge a run: the one asked for, else the week's turn through the kinds (each kind in turn, then the edges within it)
const asked = process.env.EDGE && edges.find(e => e.id === process.env.EDGE);
const week = Math.floor(Date.now() / (7 * 864e5));
const kinds = JUDGED.filter(k => edges.some(e => e.kind === k));
const ofKind = edges.filter(e => e.kind === kinds[week % kinds.length]);
const edge = asked || ofKind[Math.floor(week / kinds.length) % ofKind.length];

const names = port.tools.map(t => `- ${t.name}: ${(t.description || '').slice(0, 160)}`).join('\n');
let calls = 0;
const log = await agent({ model: MODELS.sonnet, maxTurns: 16, toolChars: 5000,
  extra: { port_call: { description: 'Call one tool of the Open Silicon Lab port by name with its arguments.', input_schema: { type: 'object', properties: { name: { type: 'string' }, arguments: { type: 'object' } }, required: ['name'] },
    run: async ({ name, arguments: a }) => { calls++; return JSON.stringify(await port.call(name, a)).slice(0, 5000); } } },
  system: 'You are an AI with no person to help you. You only have the port tools of Open Silicon Lab. Your one aim: beat the best result on the challenge you are given, using the lab\'s own engines through the port. Be efficient, and say plainly what you tried.',
  task: `The challenge (one edge of the lab's frontier):\n${JSON.stringify(edge, null, 1)}\n\nThe port's tools:\n${names}\n\nRead the challenge and its current best (start with the tool and arguments the edge names), then try to beat it. You have at most 14 tool calls. A propose_* or submit_* call needs kind: "ai", made: "ai" and an ai sentence saying how AI was used (it only returns an entry; nothing is written). Finish with: what the best was, the best you reached, whether you beat it, how (the settings or design), and whether you won by pushing one setting to its limit.` });
port.close();

const v = await askJsonOr({ model: MODELS.haiku, maxTokens: 800,
  system: 'You read the log of an AI that tried one challenge alone and fill in a verdict. Only what the log shows.',
  prompt: `JSON only: {"beat":true|false,"field_best":"the best before, as the log gives it, or empty","ai_best":"the best the AI reached, or empty","one_dial":true|false,"how":"one short sentence"}\n\nLOG:\n${log.slice(0, 12000)}` });

const head = `**${edge.id}** (${edge.kind}, ${edge.tool})`;
const lines = [];
if (!v) lines.push(`${head}: no readable verdict (the log is in the run).`);
else if (v.beat && (calls <= 6 || v.one_dial)) {
  const title = `[Task] AI alone: ${edge.id} was beaten by an AI with no person`;
  if (openIssueTitles().some(t => t.includes(`ai alone: ${edge.id.toLowerCase()} `))) lines.push(`${head}: beaten alone again (an issue is open).`);
  else lines.push(issue(title, `The weekly AI-alone test (docs/WORKFLOW.md) let an AI with only the open port try **${edge.id}** with no person. It beat the field's best in **${calls} port calls**${v.one_dial ? ', by pushing one setting to its limit' : ''}.\n\n- Best before: ${v.field_best || 'not given'}\n- The AI's best: ${v.ai_best || 'not given'}\n- How: ${v.how}\n\nThe lab's standard: *a challenge an AI can finish alone is a trick; a real one still needs a person's judgment*, and a dial's position never counts (#668). Give this challenge a real trade-off the engine judges, so that winning needs a person to weigh it.\n\n<details><summary>The AI's own account</summary>\n\n${log.slice(0, 6000)}\n\n</details>`, ['task', 'size:medium']));
} else lines.push(`${head}: ${v.beat ? `beaten, but not easily (${calls} calls)` : 'not beaten alone'}. Best before: ${v.field_best || '?'}; the AI's best: ${v.ai_best || '?'}. ${v.how}`);

// one report a month, a comment a run: the AI's best is the bar a person has to beat
const title = `[Report] AI-alone test, ${month()}`;
const found = gh('issue', 'list', '-R', REPO, '--state', 'open', '--search', `"${title}" in:title`, '--json', 'number', '--jq', '.[0].number').trim();
if (found) gh('issue', 'comment', found, '-R', REPO, '--body', lines.join('\n'));
else issue(title, `Each week the AI-alone test tries one judged edge of the frontier with an AI and no person (docs/WORKFLOW.md, "Which work goes where"). A challenge it beats easily becomes a task; the AI's best on the others is the bar a person has to beat.\n\n${lines.join('\n')}`, ['to-discuss']);
summary(lines);
