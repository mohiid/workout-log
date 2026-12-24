# Workout Log

A web app that records strength workouts and shows totals and personal records.

- Group members: YOUR NAME
- Deployed app: YOUR VERCEL URL

## Run locally

Requires Node.js 20 or later.

    npm install
    npm start

Then open http://localhost:3000.

## Server route

`POST /api/stats`

- Receives: `{ "workouts": [{ "date", "exercise", "sets", "reps", "weight" }] }`
- Returns: `{ "totals": {...}, "records": [...] }`, or `{ "error": "..." }` with status 400 or 413

## Advanced feature

Browser storage: workouts are saved in `localStorage` and restored when the page is reopened.
