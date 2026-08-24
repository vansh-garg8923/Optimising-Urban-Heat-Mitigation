import 'dotenv/config'

export const config = {
  port: Number(process.env.PORT ?? 4000),
  frontendOrigin: process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173',
  mongodbUri: process.env.MONGODB_URI,
  openMeteoTimeoutMs: Number(process.env.OPEN_METEO_TIMEOUT_MS ?? 5000),
}
