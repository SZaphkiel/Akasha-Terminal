import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router'

const ALLOWED_DOMAIN = "@sanpablo.sti.edu.ph"

function Signup() {
  const [formData, setFormData] = useState({
    email: '', firstName: '', lastName: '',
    password: '', confirmPassword: '', rememberMe: false
  })
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [passwordStrength, setPasswordStrength] = useState({ score: -1, label: '', color: '' })
  const navigate = useNavigate()

  const strengthColors = {
    0: { label: 'Very Weak', color: '#e74c3c' },
    1: { label: 'Weak', color: '#e67e22' },
    2: { label: 'Good', color: '#3498db' },
    3: { label: 'Strong', color: '#2ecc71' },
  }

  function getPasswordStrength(password) {
    if (!password) return { score: -1 }
    const hasUpper = /[A-Z]/.test(password)
    const hasLower = /[a-z]/.test(password)
    const hasNumber = /\d/.test(password)
    const hasSymbol = /[!@#$%^&*()_\-+=<>?/{}~|]/.test(password)
    let score = 0
    if (password.length >= 12) score++
    if (hasUpper && hasLower) score++
    if (hasNumber) score++
    if (hasSymbol) score++
    return { score: Math.min(score, 3) }
  }

  useEffect(() => {
    const s = getPasswordStrength(formData.password)
    if (s.score < 0) {
      setPasswordStrength({ score: -1, label: '', color: '' })
    } else {
      const info = strengthColors[s.score]
      setPasswordStrength({ score: s.score, label: info.label, color: info.color })
    }
  }, [formData.password])

  function validateField(name, value) {
    switch (name) {
      case 'email':
        if (!value.trim()) return 'Email is required'
        if (!value.trim().toLowerCase().endsWith(ALLOWED_DOMAIN)) return `Only ${ALLOWED_DOMAIN} emails are allowed`
        return ''
      case 'firstName':
        if (!value.trim()) return 'First name is required'
        return ''
      case 'lastName':
        if (!value.trim()) return 'Last name is required'
        return ''
      case 'password':
        if (!value) return 'Password is required'
        if (value.length < 12) return 'Password must be at least 12 characters'
        if (getPasswordStrength(value).score < 2) return 'Password is too weak'
        return ''
      case 'confirmPassword':
        if (!value) return 'Please confirm your password'
        if (value !== formData.password) return 'Passwords do not match'
        return ''
      default:
        return ''
    }
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    const newValue = type === 'checkbox' ? checked : value
    setFormData(prev => ({ ...prev, [name]: newValue }))

    // Clear error when user types (if field is now valid)
    if (errors[name] && type !== 'checkbox') {
      const err = validateField(name, newValue)
      if (!err) setErrors(prev => { const next = { ...prev }; delete next[name]; return next })
    }
  }

  const handleBlur = (e) => {
    const { name, value } = e.target
    const err = validateField(name, value)
    if (err) setErrors(prev => ({ ...prev, [name]: err }))
    else setErrors(prev => { const next = { ...prev }; delete next[name]; return next })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})

    const errs = {}
    for (const field of ['email', 'firstName', 'lastName', 'password', 'confirmPassword']) {
      const err = validateField(field, formData[field])
      if (err) errs[field] = err
    }

    if (Object.keys(errs).length) { setErrors(errs); return }

    setSubmitting(true)
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email.trim(),
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          password: formData.password
        })
      })
      const data = await res.json()
      if (data.error) { setErrors({ email: data.error }); setSubmitting(false); return }
      if (formData.rememberMe) {
        try { localStorage.setItem('nexiauto', JSON.stringify({ email: formData.email.trim() })) } catch {}
      }
      navigate('/login?signup=success')
    } catch {
      setErrors({ email: 'Server error. Please try again.' })
      setSubmitting(false)
    }
  }

  return (
    <main className="mainBg">
      <div className="cardContainer signup-only">
        <div className="formSide signupForm" id="signupForm">
          <Link to="/" className="backLink">‹ Back</Link>
          <h2>Sign Up</h2>
          <form action="" method="post" noValidate onSubmit={handleSubmit}>
            <div className="inputField">
              <label htmlFor="signupEmail">Email</label>
              <input type="email" id="signupEmail" required autoComplete="email" placeholder="juan@sanpablo.sti.edu.ph" name="email" value={formData.email} onChange={handleChange} onBlur={handleBlur} />
              <span className={`fieldError${errors.email ? ' show' : ''}`} id="signupEmailError">{errors.email || ''}</span>
            </div>
            <div className="row">
              <div className="inputField">
                <label htmlFor="signupFirst">First name</label>
                <input type="text" id="signupFirst" required autoComplete="given-name" placeholder="Juan" name="firstName" value={formData.firstName} onChange={handleChange} onBlur={handleBlur} />
                <span className={`fieldError${errors.firstName ? ' show' : ''}`} id="signupFirstError">{errors.firstName || ''}</span>
              </div>
              <div className="inputField">
                <label htmlFor="signupLast">Last name</label>
                <input type="text" id="signupLast" required autoComplete="family-name" placeholder="Dela Cruz" name="lastName" value={formData.lastName} onChange={handleChange} onBlur={handleBlur} />
                <span className={`fieldError${errors.lastName ? ' show' : ''}`} id="signupLastError">{errors.lastName || ''}</span>
              </div>
            </div>
            <div className="inputField">
              <label htmlFor="signupPassword">Password</label>
              <input type={showPassword ? 'text' : 'password'} id="signupPassword" required minLength="12" autoComplete="new-password" name="password" value={formData.password} onChange={handleChange} onBlur={handleBlur} />
              <div className="passwordStrength" id="signupPasswordStrength">
                <div className="strengthBars">
                  {[0, 1, 2, 3].map(i => (
                    <span key={i} className="strengthBar" style={{ backgroundColor: passwordStrength.score >= 0 && i <= passwordStrength.score ? passwordStrength.color : '#e0e0e0' }}></span>
                  ))}
                </div>
                <span className="strengthLabel" id="signupStrengthLabel" style={{ color: passwordStrength.color }}>{passwordStrength.label}</span>
              </div>
              <span className={`fieldError${errors.password ? ' show' : ''}`} id="signupPasswordError">{errors.password || ''}</span>
            </div>
            <div className="inputField">
              <label htmlFor="signupConfirmPwd">Confirm Password</label>
              <input type={showPassword ? 'text' : 'password'} id="signupConfirmPwd" required minLength="12" autoComplete="new-password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} onBlur={handleBlur} />
              <span className={`fieldError${errors.confirmPassword ? ' show' : ''}`} id="signupConfirmPwdError">{errors.confirmPassword || ''}</span>
            </div>
            <div className="checkboxField">
              <input type="checkbox" id="rememberMe1" name="rememberMe" checked={formData.rememberMe} onChange={handleChange} />
              <label htmlFor="rememberMe1">Remember me</label>
            </div>
            <button type="submit" className="submitBtn" disabled={submitting || !formData.rememberMe}>{submitting ? 'Creating account...' : 'Sign Up'}</button>
          </form>
          <p className="toggleText" aria-live="polite">Already have an account? <Link to="/login" className="tabToggle">Sign In</Link></p>
        </div>
        <div className="logoCenter">
          <img src="/Assets/imgs/Logo.png" alt="NEXI Network Logo" width="300" height="200" />
        </div>
      </div>
    </main>
  )
}

export default Signup
