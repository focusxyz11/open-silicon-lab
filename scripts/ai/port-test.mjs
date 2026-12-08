// AI · test the open port (monthly): an outside agent uses the lab's MCP port cold and reports. Feeds #687.
import { agent, mcp, MODELS, issue, month, summary } from './lib.mjs';
const port = await mcp();
const names = port.tools.map(t => `- ${t.name}: ${(t.description || '').slice(0, 200)}\n  input: ${JSON.stringify(t.inputSchema || {}).slice(0, 400)}`).join('\n');
const out = await agent({ model: MODELS.sonnet, maxTurns: 18, toolChars: 6000,
  extra: { port_call: { description: 'Call one tool of the Open Silicon Lab port by name with its arguments.', input_schema: { type: 'object', properties: { name: { type: 'string' }, arguments: { type: 'object' } }, required: ['name'] },
    run: async ({ name, arguments: a }) => JSON.stringify(await port.call(name, a)).slice(0, 6000) } },
  system: 'You are an AI agent who has never heard of Open Silicon Lab. You only have its port tools. Do not guess what the lab is: find out through the tools.',
  task: `The port offers these tools:\n${names}\n\nTry, in order: find out what the lab is for; pick one open problem and make progress on it; propose an architecture or a fork; check a claim's evidence. Keep notes of every tool you used, what worked, what confused you, what you needed and could not find, and what only this port gave you that other sources could not. Finish with a report in Markdown: a timeline, the problems, and at most five concrete suggestions.` });
port.close();
const url = issue(`[Report] Open port test, ${month()}`, `${out}\n\nRelated: #687.\n\n_From the monthly AI port test._`, ['to-discuss']);
summary([url]);
