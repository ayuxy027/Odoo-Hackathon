import { getToken } from './auth'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000'

// Helper function to get headers with authentication
export const getAuthHeaders = (): HeadersInit => {
  const token = getToken()
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  }
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }
  
  return headers
}

// Helper function for authenticated fetch requests
export const authenticatedFetch = async (
  url: string,
  options: RequestInit = {}
): Promise<Response> => {
  const headers = getAuthHeaders()
  
  // Merge with any existing headers
  const mergedHeaders = {
    ...headers,
    ...(options.headers || {}),
  }
  
  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers: mergedHeaders,
  })
  
  // If unauthorized, clear token and redirect to login
  if (response.status === 401) {
    const token = getToken()
    if (token) {
      localStorage.removeItem('auth_token')
      // Only redirect if we're not already on login/register pages
      if (!window.location.pathname.includes('/login') && 
          !window.location.pathname.includes('/register') &&
          !window.location.pathname.includes('/forgot-password')) {
        window.location.href = '/login'
      }
    }
  }
  
  return response
}

export { API_BASE }

