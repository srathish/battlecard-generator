# ⚔️ Competitive Battlecard Generator

Generate a sales **battlecard** for "us vs. competitor X": **positioning**, an honest **feature comparison**, **trap-setting discovery questions** that surface where you win, and **landmines** (where the competitor pushes back) with a way to handle each.

Built with the [Claude API](https://docs.claude.com) (`claude-opus-4-8`) using structured outputs.

> Why this exists: SEs get hit with "how are you different from X?" in every deal. A good battlecard isn't a list of checkmarks — it's the *questions* that frame the conversation toward your strengths and a credible answer for every place the competitor is genuinely good. This tool also flags claims to fact-check, because a battlecard that overclaims gets a rep burned.

---

## Quick start

```bash
git clone https://github.com/srathish/battlecard-generator
cd battlecard-generator
npm install
export ANTHROPIC_API_KEY=sk-ant-...

# Interactive:
node src/index.js

# Or with flags:
node src/index.js --product "Datadog" --competitor "New Relic" \
  --context "mid-market, cost-sensitive" > battlecard.md
```

| Flag | Meaning |
|------|---------|
| `--product` | Your product |
| `--competitor` | Who you're up against |
| `--context` | (optional) deal context |

---

## What you get

```markdown
# Battlecard: Datadog vs. New Relic
> Lead on breadth + correlation across metrics/logs/traces; defend on price.

## Feature comparison
| Dimension | Datadog | New Relic | Edge |
| Pricing model | Per-host + usage | Per-user (consumption) | ➖ even |
| Breadth of integrations | 700+ | Fewer | ✅ us |
...

## Trap-setting questions
1. **How many separate tools is your team paying for to cover metrics, logs, and traces?**
   - _Exposes:_ consolidation value where we're stronger.

## Landmines (where they push back)
- 💣 **"New Relic's pricing is simpler."**
  - _Handle it:_ Acknowledge, then reframe around total tools replaced...

## ⚠️ Verify before using live
- Confirm current pricing tiers for both products before quoting.
```

---

## How it's built

- [`src/battlecard.js`](src/battlecard.js) — the balanced-analysis prompt + JSON schema
- [`src/render.js`](src/render.js) — battlecard → Markdown
- [`src/index.js`](src/index.js) — CLI (interactive + flags)

One dependency (`@anthropic-ai/sdk`).

## Roadmap

- Ground it in real docs (paste competitor pricing/docs as context)
- Multi-competitor cards
- Export to Slack / Notion
- Keep cards versioned as the market shifts

## License

MIT
