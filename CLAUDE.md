# Project rules

## Git (must follow)

After every change, commit and push to GitHub:

```bash
git add <changed files>
git commit -m "feat: short description"
git push origin main
```

- Remote: `origin` is https://github.com/zakisheriff/GitWrapped.git, branch `main`.
- Never add a co-author line or any mention of Claude or AI to commit messages.
- Start every commit message with a proper prefix, such as `fix:`, `feat:` or `style:`.

First-time setup, only if `origin` is missing:

```bash
git remote add origin https://github.com/zakisheriff/GitWrapped.git
git branch -M main
git push -u origin main
```
