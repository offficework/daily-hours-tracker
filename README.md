# Employee Hours Calculator (`daily-hours-tracker`)

An offline-first daily and monthly attendance hours calculator built with **TanStack Start**, **React 19**, **Tailwind CSS v4**, **shadcn/ui**, and **Recharts**, configured for deployment on **Cloudflare Workers**.

---

## Features

- **Punch Log Parsing** (`src/lib/punch-parser.ts`)
  - Paste raw logs or upload `.txt` / `.csv` files (including pipe-delimited attendance exports).
  - Automatically extracts `Staff No` from header lines (e.g. `Staff No:00212599 ...`).
- **Hours & Cycle Calculation** (`src/lib/hours-calc.ts`, `src/lib/punch-types.ts`)
  - **23rd → 22nd** monthly billing cycles.
  - **Seasonal Daily Targets:** `8h 40m` (`4h 20m` half-day) for Apr–Dec; `8h 18m` (`4h 09m` half-day) for Jan–Mar.
  - **Off-Saturdays & Rest Days:** 1st & 3rd Saturdays off in Apr–Dec; 1st Saturday off in Jan–Mar (from 2026). Worked hours on Sundays, Holidays, and Off-Saturdays count as extra.
  - **Punch Code Handling:**
    - `LWRK → LWRK`: Lunch break; overlap with `12:00–12:30` is kept as worked time and the remainder is deducted.
    - `OOUT`: Official out gaps are counted as worked time.
    - Other gaps between punch pairs are deducted as off-floor time.
    - Odd punch counts flag the day as an error without short-hour calculation.
  - **Violations & Leave:** Tracks late arrivals, early-outs, `< 2h` full-day leaves, and deducts `0.5` day leave per violation beyond 3 in a cycle.
- **Per-Staff MO Date Persistence** (`src/lib/mo-storage.ts`)
  - Approved MO dates selected in the calendar are saved in `localStorage` under `moDatesByStaff`, keyed by the extracted `Staff No`.
  - Saved MO dates auto-load when switching staff data and can be viewed or deleted from the **Insights** tab.
- **Dashboards, Charts & Exports**
  - **Data Tab:** Summary KPI tiles, Attendance Health Meter (`0–100`), 4 Recharts visualizations, Daily Report table with CSV export, Light/Dark theme toggle, and optional Hinglish notes.
  - **Insights Tab:** Multi-cycle analytics with Financial Year, Cycle, and Month filters, violation breakdowns, observations/alerts, Saved MO Approved Dates manager, and CSV / Excel (`.xls`) / Print exports.

---

## Punch Input Format

```text
Staff No:00212599 FIRST MIDDLE LAST NAME
---------------------------------------------
|Att.    Date|   Time   |   Clock    |Punch |
---------------------------------------------
| 01.10.2025 | 09:43:06 | 3151       | STD  |
| 01.10.2025 | 16:05:33 | 3151       | STD  |
---------------------------------------------
```

Standard space-separated rows (`dd.mm.yyyy HH:mm:ss clock CODE`) are also supported.

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
# or
bun install
```

### 2. Run Development Server

```bash
npm run dev
# or
bun run dev
```

### 3. Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Build for production |
| `npm run build:dev` | Build in development mode |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint across the project |
| `npm run format` | Format files with Prettier |

---

## Project Structure

```text
src/
├── components/
│   ├── Charts.tsx              # Daily, status, violation, and cumulative charts
│   ├── DailyTable.tsx          # Per-day breakdown table + CSV export
│   ├── HealthMeter.tsx         # 0–100 attendance health gauge
│   ├── MonthlySummary.tsx      # Cycle summary cards
│   ├── PunchInput.tsx          # Textarea & .txt/.csv upload
│   ├── insights/
│   │   └── InsightsTab.tsx     # Multi-cycle insights, MO manager & exports
│   └── ui/                     # shadcn/ui primitives
├── lib/
│   ├── hinglish-notes.ts       # Optional Hinglish status notes
│   ├── hours-calc.ts           # Core daily & cycle calculation engine
│   ├── insights.ts             # Multi-month aggregation & observations
│   ├── mo-storage.ts           # Per-staff localStorage MO date persistence
│   ├── punch-parser.ts         # Staff No & punch log parser
│   └── punch-types.ts          # Types, cutoffs, and seasonal/Saturday rules
└── routes/
    ├── __root.tsx              # Root layout & document shell
    └── index.tsx               # Main application page
```
