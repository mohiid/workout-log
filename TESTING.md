# Testing

Run each case on the deployed site and record what happened.

| ID | Item | Steps | Expected result | Actual result |
|---|---|---|---|---|
| T01 | Page load, no data | Open the URL in a private window | Zero totals and 'No workouts yet.' | Pass |
| T02 | Add valid workout | Today, Squat, 3, 5, 135; Add | Entry listed; totals 1 / 3 / 15 / 2025; record 135 lb; form clears | Pass |
| T03 | Date field | Leave date empty; Add | 'Enter a valid date.'; nothing saved | Pass |
| T04 | Exercise field, empty | Enter only spaces; Add | 'Enter an exercise name.' | Pass |
| T05 | Exercise field, oversized | Enter 41 characters; Add | Error: 40 characters or fewer | Pass |
| T06 | Sets field | Enter 0, then 2.5 | Error: whole number from 1 to 20 | Pass |
| T07 | Reps field | Leave empty, then enter 101 | Error: whole number from 1 to 100 | Pass |
| T08 | Weight field | Enter -5, then 2001 | Error: number from 0 to 2000 | Pass |
| T09 | Personal record | Add Squat at 155, then squat at 145 | One squat record, 155 lb | Pass |
| T10 | Delete | Delete the 155 lb entry | Totals and record recalculate | Pass |
| T11 | POST /api/stats, valid | In DevTools Network, add a valid workout | Status 200 with totals and records | Pass |
| T12 | POST /api/stats, malformed JSON | In the console: fetch('/api/stats',{method:'POST',headers:{'Content-Type':'application/json'},body:'{bad'}).then(r=>r.json()).then(console.log) | 'The request is not valid JSON.' (400) | Pass |
| T13 | POST /api/stats, empty list | Same fetch with body '{"workouts":[]}' | 'The workout list is empty.' (400) | Pass |
| T14 | POST /api/stats, oversized | Same fetch with body 'x'.repeat(60000) | 'The request is too large.' (413) | Pass |
| T15 | Browser storage | Add a workout, close the tab, reopen | Workout, totals and records are restored | Pass |
| T16 | Phone screen | DevTools device mode, 375 px wide | One column, no sideways scrolling, all controls usable | Pass |
