# Optimising Urban Heat Mitigation

SIH Internal Hackathon project: HeatShield AI, a GIS decision-support dashboard for urban heat mitigation.

## Run locally

Install dependencies once in each application folder:

```powershell
cd frontend
npm install

cd ../backend
npm install
```

Run the backend in one terminal:

```powershell
cd backend
Copy-Item .env.example .env
npm run dev
```

Run the frontend in a second terminal:

```powershell
cd frontend
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` requests to the backend at `http://localhost:4000`.

## API

- `GET /api/health`
- `POST /api/analyze`
- `POST /api/scenario`
- `POST /api/optimize`

MongoDB is optional for the current MVP and is enabled by setting `MONGODB_URI` in `backend/.env`. The AI inference and explainability service is an explicitly labeled demo adapter until a trained model and validated environmental data are available. Weather analysis uses Open-Meteo when reachable and reports an unavailable state on timeout.
