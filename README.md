# fridaynoon

Your week in git, from the terminal.

```bash
npx fridaynoon <command>
```

## Commands

> Screenshots: `week` and `recap` were run on [vite](https://github.com/vitejs/vite). `deps` and `sweep` were run on a different project, since vite uses pnpm and `deps` currently supports npm projects only.

### `week`
Commits since Monday, by day and author.

![week](https://raw.githubusercontent.com/jainkushagra54/fridaynoon/refs/heads/main/docs/week.png)

### `recap`
AI-written Markdown summary of the week's commits (Gemini).

![recap](https://raw.githubusercontent.com/jainkushagra54/fridaynoon/refs/heads/main/docs/recap.png)

> Only commit messages are sent, never code. You confirm before anything is sent, and your API key is used for that run only, never saved.

### `deps`
Outdated packages, security advisories and versions released in the last 48 hours. Works with npm projects (needs `package-lock.json`).

![deps](https://raw.githubusercontent.com/jainkushagra54/fridaynoon/refs/heads/main/docs/deps.png)

### `sweep`
Stale branches, forgotten stashes, TODOs and leftover `console.log`s. Report only, nothing is deleted.

![sweep](https://raw.githubusercontent.com/jainkushagra54/fridaynoon/refs/heads/main/docs/sweep.png)

## Options

`--last-week` · `--all` (all branches) · `recap -o file.md` · `recap --yes`

## Requirements

Node.js 22.12+ and git.

## License

MIT