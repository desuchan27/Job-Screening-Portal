# Job Screening Portal

**The public careers site of an AI-assisted applicant screening system.** Applicants browse open positions, upload their documents, and apply through a guided multi-step form. Their submissions are scored and ranked for the hiring team.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)

---

## About the project

This repository is one half of our undergraduate thesis: an applicant screening system for a healthcare employer in Butuan City, Philippines.

The system replaces a manual first pass over paper applications:

1. **HR publishes a job** in the admin app (private repository), with its qualifications, required documents and the screening questions applicants must answer.
2. **Applicants apply here.** They find the job, upload a photo and documents, confirm their email, and fill in the job's own question set.
3. **The admin app screens each application.** It extracts the documents' text, has Gemini rate every qualification against a fixed rubric, and ranks applicants with the **Simple Additive Weighting (SAW)** method, so HR reviews a shortlist instead of a stack.

This portal is the part applicants see, so it focuses on a clear, forgiving application flow that works on a phone.

## Features

- **Job board:** search by keyword, filter by experience and open/closed status, and sort by newest, title or soonest deadline. Closed jobs stay visible but can't be applied to.
- **Multi-step application form**
  - documents and photo step: PDF or image uploads for each required document, with an in-page preview before submitting;
  - **AI prefill:** personal details are pre-filled from the uploaded resume while the applicant moves on;
  - **email verification** with a one-time code before submitting;
  - **dynamic steps:** each job's screening questions are defined by HR in a form builder and rendered here as typed fields (short and long text, email, phone, single and multiple choice, consent checkboxes), with validation per step.
- **Mobile-first layout:** every step, modal and filter panel is built for small screens.

## How it works

```mermaid
flowchart LR
  A[Applicant's browser] -->|pages, server actions| P[Portal<br/>Next.js server]
  A -->|file uploads| U[(UploadThing)]
  P -->|HMAC-signed requests<br/>/api/public/v1| S[Admin app<br/>ai-resume-screening]
  S --> D[(PostgreSQL)]
  S --> G[Gemini]
  S --> U
```

The portal is a **thin client**. It stores no business data, and the browser never calls the admin app directly:

- **Server-only API client.** Every call to the admin app comes from this app's server, signed with an HMAC of the method, path, body hash and timestamp. Requests older than 5 minutes are rejected.
- **Validated at the boundary.** Server action inputs and API responses are parsed with zod before they're forwarded or rendered.
- **Applicant session.** A signed, `httpOnly` cookie ties uploads to the applicant who made them.
- **Rules live on the server.** Deadlines, job status, required fields and file types are enforced by the admin API; the portal mirrors them only to give instant feedback.

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Server Components, server actions) |
| UI | React 19, Tailwind CSS 4, lucide-react icons |
| Language | TypeScript (strict) |
| Validation | zod |
| File uploads | UploadThing |
| Hosting | Vercel |

## Getting started

### Prerequisites

- Node.js 20 or newer
- A running copy of the admin app (`ai-resume-screening`), which serves the jobs and accepts applications. Locally it runs on port 3001.
- An UploadThing app token (the same app the admin reads files from)

### Setup

```bash
git clone https://github.com/desuchan27/Job-Screening-Portal.git
cd Job-Screening-Portal
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables

| Variable | Purpose |
| --- | --- |
| `SCREENING_API_URL` | Base URL of the admin app, e.g. `http://localhost:3001` |
| `PORTAL_API_SECRET` | Shared secret that signs requests to the admin API; must match the admin app |
| `APPLICANT_SESSION_SECRET` | Signs the applicant session cookie (32+ random characters) |
| `UPLOADTHING_TOKEN` | UploadThing app token |

`.env.example` explains each one. Real values never go in the repository.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server (webpack) |
| `npm run dev:turbopack` | Start the dev server with Turbopack |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Project structure

```
app/                     routes: job board, /jobs/[slug]/apply, UploadThing handler
components/
  jobs/                  job board, filters, job card
  application/           email verification
  application-steps/     documents step and dynamic question steps
  ui/                    modals, badges, tags, breadcrumbs and other primitives
server/
  api-client.ts          signed, server-only client for the admin API
  actions/               server actions the form calls (prefill, submit, email code)
  applicant-session.ts   signed applicant session cookie
lib/                     shared types and helpers
proxy.ts                 issues the applicant session on the apply page
```

## Roadmap

Work in progress, tracked as small stacked pull requests:

- [x] Upgrade to current Next.js and React releases
- [x] Server-only, signed API client; email verification before submitting
- [ ] CAPTCHA on submit (Cloudflare Turnstile) and explicit Data Privacy Act consent
- [ ] Remove the last direct database code; all data through the admin API
- [ ] Move sources under `src/` with kebab-case file names and split the large form components
- [ ] Security headers, validated environment and structured logging
- [ ] Automated tests and CI on every pull request
