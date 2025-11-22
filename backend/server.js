// Load environment variables from process.env (injected via CLI)
require('dotenv').config()

const app = require('./app')
const PORT = process.env.PORT || 4000

app.listen(PORT, () => {
  console.log(`SQLite backend listening on http://localhost:${PORT}`)
  console.log(`Supabase URL: ${process.env.SUPABASE_URL ? 'Configured' : 'Not configured'}`)
})
