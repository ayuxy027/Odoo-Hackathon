const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

export interface User {
  id: number
  email: string
  firstName: string
  lastName: string
  role: string
}

export interface AuthResponse {
  message: string
  user: User
  token: string
}

export interface RegisterRequest {
  email: string
  password: string
  firstName: string
  lastName: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface PasswordResetRequest {
  email: string
}

export interface PasswordResetVerify {
  email: string
  otp: string
  newPassword: string
}

// Get stored token from localStorage
export const getToken = (): string | null => {
  return localStorage.getItem('auth_token')
}

// Store token in localStorage
export const setToken = (token: string): void => {
  localStorage.setItem('auth_token', token)
}

// Remove token from localStorage
export const removeToken = (): void => {
  localStorage.removeItem('auth_token')
}

// Register new user
export const register = async (data: RegisterRequest): Promise<AuthResponse> => {
  const response = await fetch(`${API_URL}/api/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Registration failed')
  }

  const result = await response.json()
  if (result.token) {
    setToken(result.token)
  }
  return result
}

// Login
export const login = async (data: LoginRequest): Promise<AuthResponse> => {
  const response = await fetch(`${API_URL}/api/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Login failed')
  }

  const result = await response.json()
  if (result.token) {
    setToken(result.token)
  }
  return result
}

// Logout
export const logout = (): void => {
  removeToken()
}

// Request password reset OTP
export const requestPasswordReset = async (data: PasswordResetRequest): Promise<{ message: string; otp?: string }> => {
  const response = await fetch(`${API_URL}/api/auth/password-reset/request`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to request password reset')
  }

  return response.json()
}

// Verify OTP and reset password
export const verifyPasswordReset = async (data: PasswordResetVerify): Promise<{ message: string }> => {
  const response = await fetch(`${API_URL}/api/auth/password-reset/verify`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to reset password')
  }

  return response.json()
}

// Get current user
export const getCurrentUser = async (): Promise<{ user: User }> => {
  const token = getToken()
  if (!token) {
    throw new Error('No token found')
  }

  const response = await fetch(`${API_URL}/api/auth/me`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
  })

  if (!response.ok) {
    if (response.status === 401) {
      removeToken()
    }
    const error = await response.json()
    throw new Error(error.error || 'Failed to get user')
  }

  return response.json()
}

