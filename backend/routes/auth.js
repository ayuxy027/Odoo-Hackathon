const express = require('express')
const { createClient } = require('@supabase/supabase-js')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')
const { db } = require('../db/sqlite')

const router = express.Router()

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY
const jwtSecret = process.env.JWT_SECRET || 'your-jwt-secret-here'

if (!supabaseUrl || !supabaseServiceKey) {
  console.warn('Warning: Supabase credentials not configured. Auth features may not work.')
}

const supabase = supabaseUrl && supabaseServiceKey 
  ? createClient(supabaseUrl, supabaseServiceKey)
  : null

// Helper function to generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    { 
      id: user.id, 
      email: user.email,
      role: user.role 
    },
    jwtSecret,
    { expiresIn: '7d' }
  )
}

// Register new user
router.post('/register', async (req, res) => {
  try {
    const { email, password, firstName, lastName } = req.body

    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({ 
        error: 'Email, password, first name, and last name are required' 
      })
    }

    // Check if user already exists in local DB
    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email)
    if (existingUser) {
      return res.status(409).json({ error: 'User already exists' })
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10)

    // Create user in local database
    const result = db.prepare(`
      INSERT INTO users (email, password_hash, first_name, last_name, role)
      VALUES (?, ?, ?, ?, 'warehouse_staff')
    `).run(email, passwordHash, firstName, lastName)

    const userId = result.lastInsertRowid

    // Also create user in Supabase Auth (if available)
    if (supabase) {
      try {
        const { data, error } = await supabase.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
          user_metadata: {
            first_name: firstName,
            last_name: lastName,
            local_user_id: userId
          }
        })

        if (error && error.message !== 'User already registered') {
          console.error('Supabase user creation error:', error)
        }
      } catch (supabaseError) {
        console.error('Supabase error:', supabaseError)
        // Continue even if Supabase fails - local DB is primary
      }
    }

    // Get created user
    const user = db.prepare('SELECT id, email, first_name, last_name, role FROM users WHERE id = ?').get(userId)

    // Generate JWT token
    const token = generateToken(user)

    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role
      },
      token
    })
  } catch (error) {
    console.error('Registration error:', error)
    res.status(500).json({ error: 'Failed to register user' })
  }
})

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' })
    }

    // Find user in local database
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email)

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' })
    }

    if (!user.is_active) {
      return res.status(403).json({ error: 'Account is deactivated' })
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash)
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid email or password' })
    }

    // Generate JWT token
    const token = generateToken(user)

    res.json({
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role
      },
      token
    })
  } catch (error) {
    console.error('Login error:', error)
    res.status(500).json({ error: 'Failed to login' })
  }
})

// Request password reset (OTP)
router.post('/password-reset/request', async (req, res) => {
  try {
    const { email } = req.body

    if (!email) {
      return res.status(400).json({ error: 'Email is required' })
    }

    // Find user
    const user = db.prepare('SELECT id, email FROM users WHERE email = ?').get(email)
    if (!user) {
      // Don't reveal if user exists for security
      return res.json({ 
        message: 'If the email exists, a password reset code has been sent' 
      })
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString()
    const otpExpiry = new Date(Date.now() + 15 * 60 * 1000) // 15 minutes

    // Store OTP in database
    db.prepare(`
      UPDATE users 
      SET otp_secret = ?, updated_at = ?
      WHERE id = ?
    `).run(otp, otpExpiry.toISOString(), user.id)

    // In production, send OTP via email/SMS
    // For now, we'll return it in development (remove in production)
    console.log(`OTP for ${email}: ${otp}`)

    res.json({ 
      message: 'Password reset code sent to your email',
      // Remove this in production - only for development
      otp: process.env.NODE_ENV === 'development' ? otp : undefined
    })
  } catch (error) {
    console.error('Password reset request error:', error)
    res.status(500).json({ error: 'Failed to process password reset request' })
  }
})

// Verify OTP and reset password
router.post('/password-reset/verify', async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body

    if (!email || !otp || !newPassword) {
      return res.status(400).json({ 
        error: 'Email, OTP, and new password are required' 
      })
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ 
        error: 'Password must be at least 6 characters long' 
      })
    }

    // Find user
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email)
    if (!user || !user.otp_secret) {
      return res.status(400).json({ error: 'Invalid or expired reset code' })
    }

    // Verify OTP
    if (user.otp_secret !== otp) {
      return res.status(400).json({ error: 'Invalid reset code' })
    }

    // Check if OTP is expired (stored in updated_at)
    const otpTime = new Date(user.updated_at)
    const now = new Date()
    if (now - otpTime > 15 * 60 * 1000) {
      return res.status(400).json({ error: 'Reset code has expired' })
    }

    // Hash new password
    const passwordHash = await bcrypt.hash(newPassword, 10)

    // Update password and clear OTP
    db.prepare(`
      UPDATE users 
      SET password_hash = ?, otp_secret = NULL, updated_at = ?
      WHERE id = ?
    `).run(passwordHash, new Date().toISOString(), user.id)

    res.json({ message: 'Password reset successfully' })
  } catch (error) {
    console.error('Password reset verify error:', error)
    res.status(500).json({ error: 'Failed to reset password' })
  }
})

// Import verifyToken from middleware
const { verifyToken } = require('../middleware/auth')

// Get current user
router.get('/me', verifyToken, (req, res) => {
  try {
    const user = db.prepare(`
      SELECT id, email, first_name, last_name, role, is_active 
      FROM users 
      WHERE id = ?
    `).get(req.user.id)

    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }

    res.json({
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role
      }
    })
  } catch (error) {
    console.error('Get user error:', error)
    res.status(500).json({ error: 'Failed to get user' })
  }
})

module.exports = router

