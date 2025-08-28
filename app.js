import express from 'express';
import cors from "cors"

const app = express()
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cors({
    origin:process.env.CORS_ORIGIN,
    credentials:true
}))

import authRoutes from './routes/auth.routes.js'
app.use("/api/user/auth", authRoutes)

export default app