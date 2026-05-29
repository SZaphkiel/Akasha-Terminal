import { useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faFacebookF } from '@fortawesome/free-brands-svg-icons'
import { faPhone, faLocationDot, faEnvelope } from '@fortawesome/free-solid-svg-icons'

function Footer() {
  const [formData, setFormData] = useState({
    fullname: '',
    email: '',
    subject: '',
    message: ''
  })
  const [errors, setErrors] = useState({})
  const [formMessage, setFormMessage] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const validateEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)

  const getFieldErrors = () => {
    const errs = []
    if (!formData.fullname.trim() || formData.fullname.trim().length < 2) {
      errs.push({ field: 'fullname', message: 'Please enter your full name (at least 2 characters).' })
    }
    if (!formData.email.trim()) {
      errs.push({ field: 'email', message: 'Please enter your email address.' })
    } else if (!validateEmail(formData.email.trim())) {
      errs.push({ field: 'email', message: 'Please enter a valid email address.' })
    }
    if (!formData.subject.trim()) {
      errs.push({ field: 'subject', message: 'Please enter a subject.' })
    }
    if (!formData.message.trim() || formData.message.trim().length < 10) {
      errs.push({ field: 'message', message: 'Please enter a message (at least 10 characters).' })
    }
    return errs
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleBlur = (e) => {
    const { name } = e.target
    const fieldErrors = getFieldErrors().filter(err => err.field === name)
    setErrors(prev => ({
      ...prev,
      [name]: fieldErrors.length > 0 ? fieldErrors[0].message : ''
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormMessage(null)

    const fieldErrors = getFieldErrors()
    if (fieldErrors.length) {
      const errMap = {}
      fieldErrors.forEach(err => { errMap[err.field] = err.message })
      setErrors(errMap)
      return
    }

    setErrors({})
    setSubmitting(true)

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullname: formData.fullname.trim(),
          email: formData.email.trim(),
          subject: formData.subject.trim(),
          message: formData.message.trim()
        })
      })
      const data = await res.json()

      if (!res.ok) {
        setFormMessage({ type: 'error', text: data.error || 'Failed to send message.' })
        setSubmitting(false)
        return
      }

      setFormMessage({ type: 'success', text: data.message || "Thank you! Your message has been sent. We'll be in touch soon." })
      setFormData({ fullname: '', email: '', subject: '', message: '' })
    } catch {
      setFormMessage({ type: 'error', text: 'Network error. Please try again later.' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <footer id="footer">
      <div className="footerCotainer">
        <div className="footerWrapper">
          <div className="footerTitle">
            <h2>Contact Us</h2>
          </div>
          <div className="footerContent">
            <div className="footerInputs">
              <form action="" method="post" onSubmit={handleSubmit}>
                <fieldset>
                  <legend className="srOnly">Contact form</legend>
                  <div className="yourContact">
                    <input
                      type="text"
                      name="fullname"
                      placeholder="Juan Dela Cruz"
                      required
                      autoComplete="name"
                      value={formData.fullname}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className={errors.fullname ? 'hasError' : ''}
                    />
                    <input
                      type="email"
                      name="email"
                      placeholder="juan@sanpablo.sti.edu.ph"
                      required
                      autoComplete="email"
                      value={formData.email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className={errors.email ? 'hasError' : ''}
                    />
                  </div>
                  <div className="yourMessage">
                    <input
                      type="text"
                      name="subject"
                      placeholder="Subject"
                      required
                      autoComplete="off"
                      value={formData.subject}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className={errors.subject ? 'hasError' : ''}
                    />
                    <textarea
                      name="message"
                      rows="10"
                      cols="50"
                      placeholder="Your Message..."
                      required
                      autoComplete="off"
                      value={formData.message}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className={errors.message ? 'hasError' : ''}
                    ></textarea>
                  </div>
                  {Object.keys(errors).length > 0 && (
                    <div className="feedbackErrors show">
                      <ul>
                        {Object.values(errors).filter(Boolean).map((err, i) => (
                          <li key={i}>{err}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {formMessage && (
                    <div className="form-message" style={{
                      padding: '12px 16px',
                      borderRadius: '10px',
                      fontSize: '1.4rem',
                      textAlign: 'center',
                      background: formMessage.type === 'success' ? 'rgba(60,219,192,0.2)' : 'rgba(255,107,107,0.2)',
                      color: formMessage.type === 'success' ? '#3CDBC0' : '#ff6b6b'
                    }}>
                      {formMessage.text}
                    </div>
                  )}
                  <div className="submitButton">
                    <input type="submit" name="submitBtn" value={submitting ? 'Sending...' : 'Send Message'} id="submitBtn" disabled={submitting} />
                  </div>
                </fieldset>
              </form>
            </div>
            <div className="footerContacts">
              <ul>
                <li>
                  <a href="https://www.facebook.com/nexi.network"><FontAwesomeIcon icon={faFacebookF} />Facebook</a>
                </li>
                <li><FontAwesomeIcon icon={faPhone} />0909 999 9999</li>
                <li>
                  <a href="mailto:nexi_network@sanpablo.sti.edu.ph"><FontAwesomeIcon icon={faEnvelope} />nexi_network@sanpablo.sti.edu.ph</a>
                </li>
                <li>
                  <a href="https://maps.app.goo.gl/SzcF7a7cjjSJKN1Z6"><FontAwesomeIcon icon={faLocationDot} />4000 Lopez Jaena St, San Pablo City, Laguna</a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
