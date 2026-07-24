import React from 'react'
import { Navigate } from 'react-router-dom'
import { getAuthToken, getUserRole, clearAuth } from '../utils/apiService'

interface ProtectedRouteProps {
  children: React.ReactNode
  allowedRole: string
}

export default function ProtectedRoute({ children, allowedRole }: ProtectedRouteProps) {
  const token = getAuthToken()
  const rawRole = getUserRole()

  // 1. Check if token exists
  if (!token) {
    clearAuth()
    sessionStorage.setItem('auth_error', 'Access denied. Please login first to access this page.')
    return <Navigate to="/login" replace />
  }

  // 2. Check if user's role matches allowedRole for this section
  const userRole = (rawRole || '').toUpperCase()
  const targetRole = allowedRole.toUpperCase()

  if (userRole !== targetRole) {
    clearAuth()
    sessionStorage.setItem(
      'auth_error',
      `Unauthorized section switch! You were logged in as ${rawRole || userRole}. Please login again to access the ${allowedRole} portal.`
    )
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}
