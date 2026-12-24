# Task Decomposition: S3T Pulse

## Work Breakdown Structure (WBS)

| ID | Task | Deliverable | Done when | Days | Depends on | Status |
|----|------|-------------|-----------|------|------------|--------|
| 1.0 | Governance | project-rules.md, AGENTS.md, AI_AUDIT.md, this file | Committed to repo root | 1 | - | In progress |
| 2.0 | Monorepo scaffold | React 19 + TS strict app, router | Build passes, routes work | 1 | 1.0 | Todo |
| 3.0 | State and layout | Split Context, drawer, dialog | Keyboard accessible, 44px targets | 2-3 | 2.0 | Todo |
| 4.0 | API foundation | Express 5, Mongoose 8, Zod | CRUD works, errors handled | 4 | 2.0 | Todo |
| 5.0 | Authentication | Firebase Bearer middleware | No token returns 401 | 4 | 4.0 | Todo |
| 6.0 | Signed upload | R2 or Cloudinary upload, progress bar | 5MB and MIME limits enforced | 5 | 5.0 | Todo |
| 7.0 | Feed and realtime | Posts, Change Streams, Pusher | No duplicate cards | 6 | 4.0 | Todo |
| 8.0 | Reels and petition | Video reels, atomic $inc counter | Count updates live | 6 | 7.0 | Todo |
| 9.0 | Man Dan FC tracker | Port HW3 module | Streak tests pass | 7 | 3.0 | Todo |
| 10.0 | WebMCP | Browser tools, consent dialog, llms.txt | No action without consent | 8 | 7.0 | Todo |
| 11.0 | MCP server | MCP v2 audit tools | Tools return structured results | 9-10 | 2.0 | Todo |
| 12.0 | QA agent | ToolLoopAgent | stopWhen and toolApproval enforced | 11 | 11.0 | Todo |
| 13.0 | Testing and CI | Vitest, Playwright, GitHub Actions | Pipeline is green | 12 | 6.0-12.0 | Todo |
| 14.0 | Observability and release | Sentry, deployment, README | Lighthouse a11y 95 or higher | 13 | 13.0 | Todo |
| 15.0 | Final audit | AI_AUDIT.md, secret scan | No secrets, entries verified | 14 | 14.0 | Todo |