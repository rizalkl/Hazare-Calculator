# Hazare Scorekeeper

A fast, effortless scorekeeper for the Nepali card game **Hazare (Hazari)**, rebuilt from Streamlit into a modern React + Vite + TypeScript web application.

## Features

- **360-Point Score Tracking**: Every deal in Hazare adds up to 360 points, with live remaining-point calculation and validation.
- **Quick Adjustments & Card Counter**: Tap `0`, `−5`, `+5`, `+10`, `Rest`, or split remainders evenly. Built-in card stack helper converts counts of 10-point cards (`A, K, Q, J, 10`) and 5-point cards (`2–9`) directly into a player's score.
- **Live Standings & Dealer Rotation**: Tracks running totals, last-round deltas, distance to 1,000 (or custom target), inline player renaming, and automatic counter-clockwise dealer rotation.
- **Editable Score Sheet & Export**: Edit or delete any past round with live 360 validation, undo the last round, copy a clean text summary for group chats, or export to CSV.
- **Interactive Charts**: Switch between a cumulative **Race to 1,000** line chart and a **Totals** bar chart.
- **Hand Rankings & Rules**: Visual playing-card guide to all six 3-card Hazare combinations (`Troy`, `Colour Run`, `Run`, `Colour`, `Pair`, `Indi`) and the 360-point deck breakdown.
- **Local History**: Active games and finished tables are saved automatically in your browser's `localStorage`.

## Local Development

```bash
npm install
npm run dev
```

Runs on port `3000`.
