import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { sendOtp, verifyOtp } from '../utils/apiService'
import '../styles/Login.css'

interface ToastState {
  type: 'success' | 'error'
  message: string
}

export default function Login() {
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState<ToastState | null>(null)
  const navigate = useNavigate()

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message })
    setTimeout(() => {
      setToast(null)
    }, 4000)
  }

  useEffect(() => {
    const authError = sessionStorage.getItem('auth_error')
    if (authError) {
      sessionStorage.removeItem('auth_error')
      setError(authError)
      showToast('error', authError)
    }
  }, [])

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!email) {
      setError('Please enter your email address.')
      return
    }

    setLoading(true)
    try {
      const response = await sendOtp(email.trim())
      setLoading(false)
      setOtpSent(true)
      showToast('success', response.message || 'otp has been sent successfully')
    } catch (err: any) {
      setLoading(false)
      const msg = err?.message || 'Failed to send OTP. Please try again.'
      setError(msg)
      showToast('error', msg)
    }
  }

  const handleEditEmail = () => {
    setError('')
    setOtp('')
    setOtpSent(false)
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!otp) {
      setError('Please enter the OTP.')
      return
    }

    setLoading(true)
    try {
      const response = await verifyOtp(email.trim(), otp.trim())
      setLoading(false)
      showToast('success', response.message || 'otp has been verified')

      const role = (response.role || '').toUpperCase()
      if (role === 'ADMIN') {
        navigate('/admin')
      } else if (role === 'TEACHER') {
        navigate('/teacher')
      } else if (role === 'PARENT') {
        navigate('/parent')
      } else if (role === 'STUDENT') {
        navigate('/student')
      } else {
        navigate('/admin')
      }
    } catch (err: any) {
      setLoading(false)
      const msg = err?.message || 'Failed to verify OTP. Please try again.'
      setError(msg)
      showToast('error', msg)
    }
  }

  return (
    <div className="login-container">
      {/* Toast Notification Container */}
      {toast && (
        <div className="toast-container">
          <div className={`toast toast-${toast.type}`}>
            <span>{toast.type === 'success' ? '✓' : '✕'}</span>
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      <div className="login-card">
        {/* Logo Section */}
        <div className="logo-section">
          <img src="/logo.png" alt="Vidhyardhi ERP" className="logo" />
        </div>

        {/* Form Section */}
        <form onSubmit={otpSent ? handleVerifyOtp : handleSendOtp} className="login-form">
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
              disabled={otpSent || loading}
              required
            />
          </div>

          {otpSent && (
            <div className="form-group otp-group">
              <label htmlFor="otp" className="form-label">
                OTP
              </label>
              <input
                type="text"
                id="otp"
                className="form-input"
                placeholder="Enter the OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                disabled={loading}
                required
              />
              <button
                type="button"
                className="edit-email-link"
                onClick={handleEditEmail}
                disabled={loading}
              >
                Edit email address
              </button>
            </div>
          )}

          <div className="login-actions">
            {!otpSent ? (
              <button type="submit" className="login-button" disabled={loading}>
                {loading ? 'Sending OTP...' : 'Send OTP'}
              </button>
            ) : (
              <button type="submit" className="login-button" disabled={loading}>
                {loading ? 'Verifying OTP...' : 'Verify OTP'}
              </button>
            )}
          </div>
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
