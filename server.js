const path = require('path');
const express = require('express');

const app = express();
const MAX_WORKOUTS = 200;

// Vercel serves public/ itself; this line is for running locally.
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json({ limit: '50kb' }));

// Each rule: [field, minimum, maximum, whole numbers only]
const NUMBER_RULES = [
  ['sets', 1, 20, true],
  ['reps', 1, 100, true],
  ['weight', 0, 2000, false],
];

function isRealDate(text) {
  if (typeof text !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const date = new Date(text + 'T00:00:00Z');
  // Rejects dates such as 2026-02-30, which JavaScript would roll into March.
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text);
}

// Returns an error message, or null if the workout is valid.
function findError(workout) {
  if (!workout || typeof workout !== 'object' || Array.isArray(workout)) {
    return 'Each workout must be an object.';
  }
  if (!isRealDate(workout.date)) return 'Enter a valid date.';
  if (typeof workout.exercise !== 'string' || !workout.exercise.trim()) {
    return 'Enter an exercise name.';
  }
  if (workout.exercise.trim().length > 40) {
    return 'Exercise name must be 40 characters or fewer.';
  }
  for (const [field, min, max, whole] of NUMBER_RULES) {
    const value = workout[field];
    if (!Number.isFinite(value) || value < min || value > max || (whole && !Number.isInteger(value))) {
      const kind = whole ? 'a whole number' : 'a number';
      return `${field[0].toUpperCase() + field.slice(1)} must be ${kind} from ${min} to ${max}.`;
    }
  }
  return null;
}

// Totals across all workouts, plus the heaviest weight for each exercise.
function summarize(workouts) {
  const totals = { workouts: workouts.length, sets: 0, reps: 0, volume: 0 };
  const records = new Map();

  for (const { date, exercise, sets, reps, weight } of workouts) {
    totals.sets += sets;
    totals.reps += sets * reps;
    totals.volume += sets * reps * weight;

    const name = exercise.trim();
    const key = name.toLowerCase();
    const best = records.get(key);
    if (!best || weight > best.weight || (weight === best.weight && reps > best.reps)) {
      records.set(key, { exercise: name, weight, reps, date });
    }
  }

  totals.volume = Math.round(totals.volume * 100) / 100;
  const sorted = [...records.values()].sort((a, b) => a.exercise.localeCompare(b.exercise));
  return { totals, records: sorted };
}

// Receives { workouts: [...] } and returns { totals, records }.
app.post('/api/stats', (req, res) => {
  const workouts = req.body?.workouts;
  if (!Array.isArray(workouts)) {
    return res.status(400).json({ error: 'Send JSON with a "workouts" list.' });
  }
  if (workouts.length === 0) {
    return res.status(400).json({ error: 'The workout list is empty.' });
  }
  if (workouts.length > MAX_WORKOUTS) {
    return res.status(413).json({ error: `The log is limited to ${MAX_WORKOUTS} workouts.` });
  }
  for (const workout of workouts) {
    const error = findError(workout);
    if (error) return res.status(400).json({ error });
  }
  res.json(summarize(workouts));
});

// Handles bad JSON and oversized requests.
app.use((err, req, res, next) => {
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'The request is too large.' });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'The request is not valid JSON.' });
  }
  console.error(err);
  res.status(err.status || 500).json({ error: 'The server could not handle the request.' });
});

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`Running at http://localhost:${port}`));
}

module.exports = app;
