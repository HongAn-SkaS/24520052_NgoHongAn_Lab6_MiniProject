# Project Rules

## Stack
- React 19, TypeScript strict, Vite, React Router 7, Zod
- Express 5, Mongoose 8, Firebase 10+, Pusher
- Cloudflare R2 or Cloudinary for media

## Code
- No `any`. Validate all external data with Zod.
- Use semantic HTML. Touch targets are at least 44px.

## Security
- Never commit secrets or .env files.
- Do not use gridfs-stream, ReactDOM.render or Heroku URLs.
- Agents must get human approval before writing files.

## Workflow
- One WBS task per commit or small series of commits.
- Use Conventional Commits.
- Run typecheck, lint, tests and build before pushing (once set up).
- Log real AI mistakes in AI_AUDIT.md.