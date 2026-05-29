import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router'

function EntryModal() {
  const [visible, setVisible] = useState(false)
  const modalRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    try {
      const hasToken = localStorage.getItem('token')
      const guestVisited = localStorage.getItem('guestVisited')
      if (!hasToken && !guestVisited) {
        setVisible(true)
      }
    } catch {
      setVisible(true)
    }
  }, [])

  useEffect(() => {
    if (visible) {
      document.body.classList.add('modalOpen')
      const firstBtn = modalRef.current?.querySelector('button')
      if (firstBtn) firstBtn.focus()
    } else {
      document.body.classList.remove('modalOpen')
    }
  }, [visible])

  // Trap focus ONLY — no Escape to close, no backdrop click to close
  useEffect(() => {
    if (!visible) return

    const handleKeyDown = (e) => {
      // Prevent Escape from closing — user MUST choose an option
      if (e.key === 'Escape') {
        e.preventDefault()
        return
      }
      if (e.key === 'Tab' && modalRef.current) {
        const focusable = modalRef.current.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [visible])

  // Block all clicks outside the modal panel
  useEffect(() => {
    if (!visible) return

    const handleClick = (e) => {
      if (modalRef.current && !modalRef.current.querySelector('.entryModalPanel')?.contains(e.target)) {
        e.preventDefault()
        e.stopPropagation()
        // Refocus the first button to keep user in the modal
        const firstBtn = modalRef.current?.querySelector('button')
        if (firstBtn) firstBtn.focus()
      }
    }

    document.addEventListener('click', handleClick, true)
    return () => document.removeEventListener('click', handleClick, true)
  }, [visible])

  const handleGuestEntry = () => {
    try {
      localStorage.setItem('guestVisited', 'true')
    } catch { /* ignore */ }
    setVisible(false)
    document.body.classList.remove('modalOpen')
  }

  const handleSignIn = () => {
    setVisible(false)
    document.body.classList.remove('modalOpen')
    navigate('/login')
  }

  if (!visible) return null

  return (
    <div id="entryModal" className="entryModal" aria-modal="true" role="dialog" aria-labelledby="entryModalTitle" aria-describedby="entryModalDesc" ref={modalRef}>
      <div className="entryModalBackdrop" aria-hidden="true"></div>
      <div className="entryModalPanel">
        <div className="entryModalHeader">
          <p className="modalLabel">Welcome</p>
          <h2 id="entryModalTitle">Enter NEXI Network</h2>
          <p className="modalDescription" id="entryModalDesc">Sign in to access your account, or continue as a guest to browse the site.</p>
        </div>
        <div className="entryModalActions">
          <button type="button" id="signInToggleButton" className="modalActionButton" onClick={handleSignIn}>Sign In</button>
          <button type="button" id="guestEntryButton" className="modalActionButton secondary" onClick={handleGuestEntry}>Continue as Guest</button>
        </div>
      </div>
    </div>
  )
}

export default EntryModal
