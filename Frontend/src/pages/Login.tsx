import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../styles/Login.css'

export default function Login() {
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!email) {
      setError('Please enter your email address.')
      return
    }

    setOtpSent(true)
  }

  const handleEditEmail = () => {
    setError('')
    setOtp('')
    setOtpSent(false)
  }

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    // Demo OTP flow
    if (otp !== '123456') {
      setError('Invalid OTP. Please try again.')
      return
    }

    if (email === 'admin@vidhyardhi.com') {
      navigate('/admin')
    } else if (email === 'teacher@vidhyardhi.com') {
      navigate('/teacher')
    } else if (email === 'parent@vidhyardhi.com') {
      navigate('/parent')
    } else {
      setError('Invalid email address. Please try again.')
    }
  }

  return (
    <div className="login-container">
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
              disabled={otpSent}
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
                required
              />
              <button
                type="button"
                className="edit-email-link"
                onClick={handleEditEmail}
              >
                Edit email address
              </button>
            </div>
          )}

          <div className="login-actions">
            {!otpSent ? (
              <button type="submit" className="login-button">
                Send OTP
              </button>
            ) : (
              <button type="submit" className="login-button">
                Verify OTP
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
