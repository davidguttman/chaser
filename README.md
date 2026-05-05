# Chaser

Chaser is a mobile-first prototype for a freelancer payment companion: a quiet professional assistant that tracks unpaid invoices and schedules polite follow-up reminders.

## Prototype scope

- Dashboard with outstanding balance, overdue count, active invoice cards, and email preview
- Invoice detail screen with reminder timeline, chase style, pause chasing, and mark-as-paid flow
- New invoice speed dial with client, amount, due date, tone, optional gated deliverable, and generated reminder schedule
- Demo-only local React state and sample data

## Non-goals

This prototype does not include authentication, payment processing, accounting integrations, collections/legal workflows, or real email sending.

## Development

```bash
npm install
npm run typecheck
npm run build
```

For local development, use the Vite dev script only in an appropriate local environment:

```bash
npm run dev
```
