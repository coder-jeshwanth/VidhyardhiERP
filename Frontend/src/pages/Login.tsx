import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../styles/Login.css'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    
    // Hardcoded logic
    if (email === 'admin@vidhyardhi.com' && password === 'admin123') {
      navigate('/admin')
    } else if (email === 'teacher@vidhyardhi.com' && password === 'teacher123') {
      navigate('/teacher')
    } else if (email === 'parent@vidhyardhi.com' && password === 'parent123') {
      navigate('/parent')
    } else {
      setError('Invalid email or password. Please try again.')
    }
  }

  const handleForgotPassword = () => {
    console.log('Forgot password clicked')
    // Add forgot password logic
  }

  return (
    <div className="login-container">
      <div className="login-card">
        {/* Logo Section */}
        <div className="logo-section">
          <img src="/logo.png" alt="Vidhyardhi ERP" className="logo" />
        </div>

        {/* Form Section */}
        <form onSubmit={handleLogin} className="login-form">
          <h2 className="login-title">Welcome Back</h2>
          <p className="login-subtitle">Sign in to your account to continue</p>
          
          {error && (
            <div style={{ color: '#dc2626', marginBottom: '16px', fontSize: '14px', textAlign: 'center', backgroundColor: 'rgba(220, 38, 38, 0.1)', padding: '10px', borderRadius: '8px' }}>
              {error}
            </div>
          )}

          {/* Email Input */}
          <div className="form-group">
            <label htmlFor="email" className="form-label">
              Email Address
            </label>
            <input
              type="email"
              id="email"
              className="form-input"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {/* Password Input */}
          <div className="form-group">
            <label htmlFor="password" className="form-label">
              Password
            </label>
            <div className="password-input-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                className="form-input"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
          </div>

          {/* Forgot Password Link */}
          <div className="forgot-password-section">
            <button
              type="button"
              className="forgot-password-link"
              onClick={handleForgotPassword}
            >
              Forgot Password?
            </button>
          </div>

          {/* Login Button */}
          <button type="submit" className="login-button">
            Sign In
          </button>
        </form>

        {/* Footer */}
        <div className="login-footer">
          <p className="footer-text">
            © 2026 Vidhyardhi ERP. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  )
}
