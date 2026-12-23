# SkillPassport

**Verified proof of real work in one link — companies check before hiring.**

> Honest status: **idea stage.** No users, no revenue, no product live yet.
> This repository holds the concept, the demand-test plan, and (if demand is
> proven) the first build. Nothing here claims traction that does not exist.

## The problem

Resumes lie, and everyone knows it.

- Candidates inflate titles, skills, and project claims because there is no
  cheap way for a company to check.
- Hiring teams spend hours screening, calling references, and still guess.
- Honest candidates with real work get lost in the same pile as inflated ones.
- Certificates and badges exist, but they are scattered across platforms,
  easy to screenshot, hard to verify, and rarely tied to actual work output.

The result: slow hiring, bad hires, and good people rejected for the wrong
reasons.

## The idea

One link per person: a **SkillPassport** — a public, verifiable page that
shows proof of real work, not claims.

Each entry on the passport is evidence, not a bullet point:

- **Work artifacts** — shipped projects, repos, live URLs, designs, writing,
  with timestamps.
- **Verified credentials** — certificates checked against the issuer where
  possible, with credential IDs / verification URLs, not screenshots.
- **Third-party signals** — references, endorsements tied to specific work,
  platform activity that can be re-checked.
- **Verification status per item** — every entry is labelled clearly:
  `verified`, `self-claimed`, or `unverifiable`. No fake green ticks.

A hiring manager opens one link and can see, in minutes, what is real,
what is claimed, and what could not be checked.

## How it would work

1. **Candidate builds a passport** — adds work, credentials, and links.
   The system pulls what it can automatically (e.g. public repos, issuer
   verification pages) and marks the rest as self-claimed.
2. **Verification layer** — each item gets a status and a "how this was
   checked" note. Items that cannot be checked stay visibly unchecked.
3. **One shareable link** — the candidate puts it on applications, LinkedIn,
   and portfolios. Companies open it before interviews.
4. **Company view** — a clean summary: verified skills, evidence strength,
   gaps, and questions worth asking in the interview.
5. **Trust rules** — no paid "verified" badges, no boosting. If verification
   can be bought, the passport is worthless.

## Money model (hypothesis, not proven)

- **Free for candidates** — a basic passport must be free, or honest
  candidates will not adopt it.
- **Paid for companies** — per-check or subscription pricing for hiring
  teams that want structured verification reports, bulk checks, and
  ATS-friendly exports.
- **Possible later:** premium candidate features (custom domain, analytics
  on who viewed the passport) — only if they never touch verification
  status.

This model is a hypothesis to test, not a claim. Pricing, willingness to
pay, and who actually pays are open questions for the demand test.

## Roadmap

See [ROADMAP.md](./ROADMAP.md). Short version:

1. **14-day demand test first** — talk to hiring managers and candidates,
   measure real interest before building anything serious.
2. **Gate:** only build the MVP if the demand test passes its thresholds.
3. **MVP:** manual/semi-automated passport pages for a small pilot group.
4. **Kill criteria are written down in advance** — if the signals are not
   there, the idea stops instead of drifting.

## Why this could matter

Hiring is one of the most expensive, error-prone decisions a company makes,
and the current proof system (resumes + screenshots + gut feel) is broken
for both sides. A neutral, evidence-first passport helps honest candidates
stand out and helps companies decide faster — if, and only if, the
verification is real.

## Status

- Stage: idea / demand test
- Users: 0
- Revenue: 0
- Product: not built yet

Built in the open. Feedback and criticism welcome via issues.
