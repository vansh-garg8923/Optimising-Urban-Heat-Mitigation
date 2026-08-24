import express, { type ErrorRequestHandler } from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import { config } from './config.js'
import routes from './routes.js'

const app = express()
app.use(cors({ origin: config.frontendOrigin }))
app.use(express.json({ limit: '1mb' }))
app.use('/api', routes)

const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  if (error?.name === 'ZodError') return response.status(400).json({ error: { code: 'INVALID_REQUEST', message: 'Request validation failed.', details: error.issues } })
  console.error(error)
  return response.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'The server could not complete the request.', details: {} } })
}
app.use(errorHandler)

async function start() {
  if (config.mongodbUri) {
    try { await mongoose.connect(config.mongodbUri); console.log('MongoDB connected') } catch (error) { console.warn('MongoDB unavailable; continuing without persistence.', error instanceof Error ? error.message : error) }
  } else console.warn('MONGODB_URI is not configured; running without persistence.')
  app.listen(config.port, () => console.log(`HeatShield API listening on http://localhost:${config.port}`))
}

start().catch((error) => { console.error(error); process.exit(1) })
