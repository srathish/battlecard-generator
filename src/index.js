#!/usr/bin/env node
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { generateBattlecard } from './battlecard.js';
import { renderMarkdown } from './render.js';

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith('--')) continue;
    const key = argv[i].replace(/^--/, '');
    if (key.includes('=')) {
      const [k, v] = key.split('=');
      args[k] = v;
    } else {
      args[key] = argv[i + 1];
      i++;
    }
  }
  return args;
}

async function promptMissing(args) {
  if (args.product && args.competitor) return args;
  const rl = readline.createInterface({ input, output });
  try {
    if (!args.product) args.product = await rl.question('Our product: ');
    if (!args.competitor) args.competitor = await rl.question('Competitor: ');
    if (!args.context) args.context = await rl.question('Deal context (optional, Enter to skip): ');
  } finally {
    rl.close();
  }
  return args;
}

async function main() {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error('Missing ANTHROPIC_API_KEY.  export ANTHROPIC_API_KEY=sk-ant-...');
    process.exit(1);
  }
  let args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log(
      'Usage: battlecard-generator --product "X" --competitor "Y" [--context "Z"]\n' +
        'Runs interactively if flags are omitted.'
    );
    return;
  }
  args = await promptMissing(args);

  console.error('\nBuilding the battlecard...\n');
  const card = await generateBattlecard({
    product: args.product,
    competitor: args.competitor,
    context: args.context || '',
  });
  process.stdout.write(renderMarkdown({ ...args, card }));
}

main().catch((e) => {
  console.error('Error:', e.message);
  process.exit(1);
});
