import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faEye, faEyeSlash } from '@fortawesome/free-regular-svg-icons'

const ALLOWED_DOMAIN = "@sanpablo.sti.edu.ph"
const MAX_ATTEMPTS = 10
const ATTEMPT_WINDOW = 15 * 60 * 1000

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [emailError, setEmailError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formMessage, setFormMessage] = useState(null)
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  useEffect(() => {
    if (searchParams.get('signup') === 'success') {
      showToast('Sign up successful! Please sign in.', 'success')
      const cleanUrl = window.location.origin + window.location.pathname
      window.history.replaceState({}, '', cleanUrl)
    }
  }, [searchParams])

  useEffect(() => {
    try {
      const data = localStorage.getItem('nexiauto')
      if (data) {
        const { email: savedEmail } = JSON.parse(data)
        if (savedEmail) {
          setEmail(savedEmail)
          setRememberMe(true)
        }
      }
    } catch {}
  }, [])

  function showToast(message, type) {
    const existing = document.querySelector('.toast-notification')
    if (existing) existing.remove()
    const toast = document.createElement('div')
    toast.className = 'toast-notification'
    toast.textContent = message
    toast.dataset.type = type
    document.body.appendChild(toast)
    requestAnimationFrame(() => toast.classList.add('show'))
    setTimeout(() => {
      toast.classList.remove('show')
      setTimeout(() => toast.remove(), 300)
    }, 1000)
  }

  function getSigninAttempts() {
    try {
      const raw = localStorage.getItem('signinAttempts')
      if (!raw) return { count: 0, first: 0 }
      const data = JSON.parse(raw)
      if (Date.now() - data.first > ATTEMPT_WINDOW) {
        localStorage.removeItem('signinAttempts')
        return { count: 0, first: 0 }
      }
      return data
    } catch { return { count: 0, first: 0 } }
  }

  function recordSigninAttempt() {
    try {
      const current = getSigninAttempts()
      const updated = { count: current.count + 1, first: current.first || Date.now() }
      localStorage.setItem('signinAttempts', JSON.stringify(updated))
    } catch {}
  }

  function resetSigninAttempts() {
    try { localStorage.removeItem('signinAttempts') } catch {}
  }

  function validateEmail(value) {
    if (!value.trim()) return 'Email is required'
    if (!value.trim().toLowerCase().endsWith(ALLOWED_DOMAIN)) return `Only ${ALLOWED_DOMAIN} emails are allowed`
    return ''
  }

  function validatePassword(value) {
    if (!value) return 'Password is required'
    return ''
  }

  const handleEmailChange = (e) => {
    const val = e.target.value
    setEmail(val)
    if (emailError) {
      const err = validateEmail(val)
      if (!err) setEmailError('')
    }
  }

  const handleEmailBlur = (e) => {
    const err = validateEmail(e.target.value)
    setEmailError(err)
  }

  const handlePasswordChange = (e) => {
    const val = e.target.value
    setPassword(val)
    if (passwordError) {
      const err = validatePassword(val)
      if (!err) setPasswordError('')
    }
  }

  const handlePasswordBlur = (e) => {
    const err = validatePassword(e.target.value)
    setPasswordError(err)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setEmailError('')
    setPasswordError('')

    const attempts = getSigninAttempts()
    if (attempts.count >= MAX_ATTEMPTS) {
      const remaining = Math.ceil((ATTEMPT_WINDOW - (Date.now() - attempts.first)) / 60000)
      showToast(`Too many attempts. Try again in ${remaining} minute(s).`, 'error')
      return
    }

    let hasError = false
    const eErr = validateEmail(email)
    const pErr = validatePassword(password)
    if (eErr) { setEmailError(eErr); hasError = true }
    if (pErr) { setPasswordError(pErr); hasError = true }
    if (hasError) {
      recordSigninAttempt()
      return
    }

    setSubmitting(true)

    try {
      const res = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password })
      })
      const data = await res.json()

      if (data.error) {
        recordSigninAttempt()
        showToast(data.error, 'error')
        setSubmitting(false)
        return
      }

      resetSigninAttempts()
      if (rememberMe) {
        try { localStorage.setItem('nexiauto', JSON.stringify({ email: email.trim() })) } catch {}
      } else {
        try { localStorage.removeItem('nexiauto') } catch {}
      }
      try {
        localStorage.setItem('token', data.token)
        localStorage.setItem('user', JSON.stringify(data.user))
        localStorage.setItem('userRole', data.user.role)
        localStorage.setItem('accountType', data.user.department)
      } catch {}
      showToast('Sign in successful!', 'success')
      setTimeout(() => navigate('/'), 1000)
    } catch {
      recordSigninAttempt()
      showToast('Server error. Please try again.', 'error')
      setSubmitting(false)
    }
  }

  return (
    <main className="mainBg">
      <div className="cardContainer signin-only">
        <div className="logoCenter">
          <img src="/Assets/imgs/Logo.png" alt="NEXI Network Logo" width="300" height="200" />
        </div>
        <div className="formSide signinForm" id="signinForm">
          <Link to="/" className="backLink">‹ Back</Link>
          <h2>Sign In</h2>
          <form action="" method="post" noValidate onSubmit={handleSubmit}>
            <div className="inputField">
              <label htmlFor="signinEmail">Email</label>
              <input type="email" id="signinEmail" required autoComplete="email" value={email} onChange={handleEmailChange} onBlur={handleEmailBlur} />
              <span className={`fieldError${emailError ? ' show' : ''}`} id="signinEmailError">{emailError}</span>
            </div>
            <div className="inputField">
              <label htmlFor="signinPassword">Password</label>
              <div className="passwordWrapper">
                <input type={showPassword ? 'text' : 'password'} id="signinPassword" required minLength="12" autoComplete="current-password" value={password} onChange={handlePasswordChange} onBlur={handlePasswordBlur} />
                <button type="button" className="passwordToggle" id="signinPasswordToggle" aria-label="Toggle password visibility" tabIndex="-1" onClick={() => setShowPassword(!showPassword)}>
                  <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
                </button>
              </div>
              <span className={`fieldError${passwordError ? ' show' : ''}`} id="signinPasswordError">{passwordError}</span>
            </div>
            <div className="checkboxField">
              <input type="checkbox" id="rememberMe2" checked={rememberMe} onChange={e => setRememberMe(e.target.checked)} />
              <label htmlFor="rememberMe2">Remember me</label>
              <a href="#" className="forgotLink" onClick={e => e.preventDefault()}>Forgot Password?</a>
            </div>
            <button type="submit" className="submitBtn" disabled={submitting}>{submitting ? 'Signing in...' : 'Sign In'}</button>
          </form>
          <p className="toggleText" aria-live="polite">Don't have an account? <Link to="/signup" className="tabToggle">Sign Up</Link></p>
        </div>
      </div>
    </main>
  )
}

export default Login
