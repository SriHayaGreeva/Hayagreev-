# HAYAGREEV — Personal Budget Tracker

Personal budget tracker that uses Google Gemini to scan bank SMS messages and turn them into structured transactions, so spending is captured without manual entry.

See [DOCUMENTATION.md](DOCUMENTATION.md) for business requirements, technical specifications, and system architecture.

## Status

Personal prototype, originally built in Google AI Studio.

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS 4
- Express server (`server.ts`)
- Google Gemini (`@google/genai`) for SMS scanning

## Run locally

Prerequisites: Node.js

```bash
npm install
```

Copy `.env.example` to `.env.local` and set your own key (never commit `.env.local` — it is gitignored):

```
GEMINI_API_KEY=your_key_here
```

```bash
npm run dev     # run app + server locally
npm run build   # production build
npm start       # run production build
npm run lint    # type-check
```

## Owner

Srinivasulu Duddu — Head of Information Systems, UAE retail group, Dubai.
