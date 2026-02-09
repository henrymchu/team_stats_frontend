# Team Stats Frontend

A React dashboard for viewing NBA team statistics. Connects to the [team_stats_backend](../team_stats_backend) Django backend.

## Pages

- **NBA Stats** (`/`) — Horizontal bar charts for points, steals, rebounds, and wins per team. Filterable by conference (All / Eastern / Western). Team logos displayed alongside names.
- **Team Rankings** (`/rankings`) — Ranked table of all 30 NBA teams by composite score, with wins, PPG, SPG, and RPG. Filterable by conference with alternating row colors.

## Tech Stack

- React 19 + Vite
- Chart.js via react-chartjs-2
- Tailwind CSS v4
- Axios for API calls
- React Router for client-side routing

## Getting Started

### Prerequisites

- Node.js 20+
- The Django backend (`team_stats_backend`) running on `http://localhost:8000`

### Install and Run

```bash
npm install
npm run dev
```

The app will be available at `http://localhost:5173`. The Vite dev server proxies `/api` requests to the Django backend.

### Build for Production

```bash
npm run build
npm run preview
```

## API Endpoints Used

| Endpoint | Description |
|---|---|
| `GET /api/chart/bar/points/` | Average points per game by team |
| `GET /api/chart/bar/steals/` | Steals per game by team |
| `GET /api/chart/bar/rebounds/` | Rebounds per game by team |
| `GET /api/chart/bar/wins/` | Total wins by team |
| `GET /api/teams/logos/` | Team logos (base64 SVGs) |
| `GET /api/teams/rankings/` | Overall team rankings with composite score |
