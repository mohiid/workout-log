const STORAGE_KEY = 'workouts';

const form = document.querySelector('#workout-form');
const submitButton = form.querySelector('button');
const message = document.querySelector('#message');
const historyList = document.querySelector('#history');
const recordList = document.querySelector('#records');

let workouts = loadWorkouts();

// Browser storage: restore saved workouts when the page opens.
function loadWorkouts() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveWorkouts() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(workouts));
  } catch {
    message.textContent = 'This browser could not save your workouts.';
  }
}

// Sends the list to the server, which validates it and calculates the statistics.
async function requestStats(list) {
  if (list.length === 0) {
    return { totals: { workouts: 0, sets: 0, reps: 0, volume: 0 }, records: [] };
  }
  const response = await fetch('/api/stats', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ workouts: list }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  return data;
}

// textContent is used so that typed text is never treated as HTML.
function makeItem(text) {
  const item = document.createElement('li');
  const span = document.createElement('span');
  span.textContent = text;
  item.append(span);
  return item;
}

function render(stats) {
  for (const [name, value] of Object.entries(stats.totals)) {
    document.querySelector(`#total-${name}`).textContent = value.toLocaleString();
  }

  recordList.replaceChildren(
    ...stats.records.map((r) => makeItem(`${r.exercise}: ${r.weight} lb × ${r.reps} reps (${r.date})`))
  );
  if (!stats.records.length) recordList.append(makeItem('No records yet.'));

  renderHistory();
}

function renderHistory() {
  const items = workouts.map((w, index) => {
    const item = makeItem(`${w.date} · ${w.exercise} · ${w.sets} × ${w.reps} at ${w.weight} lb`);
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Delete';
    button.addEventListener('click', () => {
      const next = workouts.filter((_, i) => i !== index);
      update(next);
    });
    item.append(button);
    return item;
  });
  historyList.replaceChildren(...items);
  if (!items.length) historyList.append(makeItem('No workouts yet.'));
}

function setBusy(busy) {
  submitButton.disabled = busy;
  historyList.querySelectorAll('button').forEach((b) => (b.disabled = busy));
}

// Saves a new list only after the server accepts it.
async function update(next) {
  message.textContent = '';
  setBusy(true);
  try {
    const stats = await requestStats(next);
    workouts = next;
    saveWorkouts();
    render(stats);
    return true;
  } catch (error) {
    message.textContent = error.message || 'Could not reach the server.';
    return false;
  } finally {
    setBusy(false);
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const fields = new FormData(form);
  // An empty box is sent as null so the server rejects it (Number('') would be 0).
  const toNumber = (name) => (fields.get(name) === '' ? null : Number(fields.get(name)));
  const workout = {
    date: fields.get('date'),
    exercise: fields.get('exercise').trim(),
    sets: toNumber('sets'),
    reps: toNumber('reps'),
    weight: toNumber('weight'),
  };
  if (await update([workout, ...workouts])) form.reset();
});

renderHistory();
// Recalculate statistics for any restored workouts.
update(workouts);
