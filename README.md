# Git Wrapped

Your year on GitHub, told back to you as a story you swipe through: your first commit, your total, a guessing game, top languages, commit status, loudest day, longest streak, a rip-open pack of your top repos, a trip through your past years, and cards to share.

## Run it

```bash
npm install
cp .env.example .env.local
npm run dev
```

Put a GitHub token in `.env.local` as `GITHUB_TOKEN`. It needs no scopes. Without one, `/demo` still works.

| Route | What it shows |
| --- | --- |
| `/` | Username and head to head forms |
| `/demo` | A story with made-up data |
| `/:username` | Someone's year |
| `/vs/:a/:b` | Two people compared |

## Where the numbers come from

Everything comes from GitHub's GraphQL API and is cached for an hour. Private repos are never named, even the token owner's. Languages are ranked by commits to repos where that language is the main one.

## How it is put together

- `lib/stats.ts` turns raw contributions into the story's numbers, and `lib/status.ts` picks the commit status.
- `lib/gl/thermal.ts` draws every background in one shader. `lib/gl/charm.ts` draws the chrome shapes.
- `components/story.tsx` is the player. `components/deck.tsx` sets the order and skips chapters with no data.
- Controls come from [@zakisheriff/liquid-glass](https://www.npmjs.com/package/@zakisheriff/liquid-glass).

```bash
npm test
npm run typecheck
```
