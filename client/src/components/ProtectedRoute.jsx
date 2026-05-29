import { Navigate } from 'react-router'

function ProtectedRoute({ children, requiredRole }) {
  let user = null
  try {
    const token = localStorage.getItem('token')
    const userStr = localStorage.getItem('user')
    if (token && userStr) user = JSON.parse(userStr)
  } catch {}

  if (!user) return <Navigate to="/login" replace />
  if (requiredRole && user.role !== requiredRole) return <Navigate to="/" replace />

  return children
}

export default ProtectedRoute
