const express = require('express')
const cors = require('cors')

const healthRoutes = require('./routes/health')
const counterRoutes = require('./routes/counter')
const productsRoutes = require('./routes/products')
const receiptsRoutes = require('./routes/receipts')
const deliveriesRoutes = require('./routes/deliveries')
const transfersRoutes = require('./routes/transfers')
const adjustmentsRoutes = require('./routes/adjustments')
const moveHistoryRoutes = require('./routes/moveHistory')
const dashboardRoutes = require('./routes/dashboard')
const categoriesRoutes = require('./routes/categories')
const authRoutes = require('./routes/auth')

const app = express()

app.use(cors());

app.use(express.json())

// Public routes first
app.use('/api', healthRoutes)
app.use('/api/auth', authRoutes)

// Protected routes - require authentication
app.use('/api', counterRoutes)
app.use('/api', productsRoutes)
app.use('/api', receiptsRoutes)
app.use('/api', deliveriesRoutes)
app.use('/api', transfersRoutes)
app.use('/api', adjustmentsRoutes)
app.use('/api', moveHistoryRoutes)
app.use('/api', dashboardRoutes)
app.use('/api', categoriesRoutes)

module.exports = app