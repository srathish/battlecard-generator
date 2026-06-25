import Anthropic from '@anthropic-ai/sdk';

const MODEL = process.env.BATTLECARD_MODEL || 'claude-opus-4-8';

const SYSTEM_PROMPT = `You are a Sales Engineer building a competitive battlecard.
Be balanced and honest — a battlecard that pretends you win everywhere gets a rep
caught flat-footed. Give the real comparison, the discovery questions that surface
where YOU are stronger ("trap questions"), and the landmines (where the competitor
is genuinely better or has a sticky story) with a credible way to handle each.
Base this on widely-known, general market positioning; flag anything that should be
verified before using it live.`;

const SCHEMA = {
  type: 'object',
  properties: {
    positioning: { type: 'string', description: 'One-line frame for us vs. them.' },
    comparison: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          dimension: { type: 'string' },
          us: { type: 'string' },
          them: { type: 'string' },
          advantage: { type: 'string', enum: ['us', 'them', 'even'] },
        },
        required: ['dimension', 'us', 'them', 'advantage'],
        additionalProperties: false,
      },
    },
    trap_questions: {
      type: 'array',
      description: 'Discovery questions that surface our strengths / their weaknesses.',
      items: {
        type: 'object',
        properties: {
          question: { type: 'string' },
          why: { type: 'string', description: 'What it exposes.' },
        },
        required: ['question', 'why'],
        additionalProperties: false,
      },
    },
    landmines: {
      type: 'array',
      description: 'Where the competitor wins or has a sticky narrative, and how to handle it.',
      items: {
        type: 'object',
        properties: {
          landmine: { type: 'string' },
          response: { type: 'string' },
        },
        required: ['landmine', 'response'],
        additionalProperties: false,
      },
    },
    verify_before_using: {
      type: 'array',
      description: 'Claims a rep should fact-check before saying them in a deal.',
      items: { type: 'string' },
    },
  },
  required: ['positioning', 'comparison', 'trap_questions', 'landmines', 'verify_before_using'],
  additionalProperties: false,
};

export async function generateBattlecard({ product, competitor, context }) {
  const client = new Anthropic();
  const userMessage = [
    `Our product: ${product}`,
    `Competitor: ${competitor}`,
    context ? `Deal context: ${context}` : null,
    '',
    'Produce a competitive battlecard as structured JSON.',
  ]
    .filter(Boolean)
    .join('\n');

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 8000,
    system: SYSTEM_PROMPT,
    output_config: { format: { type: 'json_schema', schema: SCHEMA } },
    messages: [{ role: 'user', content: userMessage }],
  });

  if (response.stop_reason === 'refusal') throw new Error('The request was declined.');
  const text = response.content.find((b) => b.type === 'text')?.text;
  if (!text) throw new Error('No content returned.');
  return JSON.parse(text);
}
