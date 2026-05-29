import { useState, useEffect, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faUser, faRightFromBracket, faUserPen, faTrashCan, faChevronDown } from '@fortawesome/free-solid-svg-icons'

function getInitials(name) {
  if (!name) return '?'
  const parts = name.trim().split(/\s+/)
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
  return parts[0][0].toUpperCase()
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [user, setUser] = useState(null)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const headerRef = useRef(null)
  const headerListRef = useRef(null)
  const menuToggleRef = useRef(null)
  const dropdownRef = useRef(null)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const handleScroll = () => {
      if (!headerRef.current) return
      headerRef.current.classList.toggle('scrolled', window.scrollY > 40)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    try {
      const token = localStorage.getItem('token')
      const userStr = localStorage.getItem('user')
      if (token && userStr) setUser(JSON.parse(userStr))
      else setUser(null)
    } catch { setUser(null) }
  }, [])

  useEffect(() => {
    setMenuOpen(false)
    document.body.classList.remove('menuOpen')
    setDropdownOpen(false)
    setShowDeleteConfirm(false)
  }, [location])

  useEffect(() => {
    document.body.classList.toggle('menuOpen', menuOpen)
  }, [menuOpen])

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    if (dropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [dropdownOpen])

  useEffect(() => {
    let touchStartX = 0, touchStartY = 0, touchStartTime = 0, isSwiping = false, swipeHandled = false

    const handleTouchStart = (e) => {
      if (menuOpen || e.touches[0].clientX < 20) {
        touchStartX = e.touches[0].clientX
        touchStartY = e.touches[0].clientY
        touchStartTime = Date.now()
        isSwiping = true
        swipeHandled = false
      }
    }

    const handleTouchMove = (e) => {
      if (!isSwiping || swipeHandled) return
      const deltaX = e.touches[0].clientX - touchStartX
      const deltaY = Math.abs(e.touches[0].clientY - touchStartY)
      const elapsed = Date.now() - touchStartTime

      if (menuOpen && deltaX < -50 && deltaY < Math.abs(deltaX) * 0.8 && elapsed < 400) {
        setMenuOpen(false); isSwiping = false; swipeHandled = true
      } else if (!menuOpen && deltaX > 50 && deltaY < Math.abs(deltaX) * 0.8 && touchStartX < 20 && elapsed < 400) {
        setMenuOpen(true); isSwiping = false; swipeHandled = true
      }
    }

    const handleTouchEnd = () => { isSwiping = false }

    document.addEventListener('touchstart', handleTouchStart, { passive: true })
    document.addEventListener('touchmove', handleTouchMove, { passive: true })
    document.addEventListener('touchend', handleTouchEnd, { passive: true })
    return () => {
      document.removeEventListener('touchstart', handleTouchStart)
      document.removeEventListener('touchmove', handleTouchMove)
      document.removeEventListener('touchend', handleTouchEnd)
    }
  }, [menuOpen])

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && menuOpen) {
        setMenuOpen(false)
        menuToggleRef.current?.focus()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [menuOpen])

  const handleContactClick = (e) => {
    e.preventDefault()
    setMenuOpen(false)
    document.getElementById('footer')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleSignOut = () => {
    try {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      localStorage.removeItem('userRole')
      localStorage.removeItem('accountType')
      localStorage.removeItem('signinAttempts')
    } catch { /* ignore */ }
    setUser(null)
    setDropdownOpen(false)
    window.location.reload()
  }

  const handleDeleteAccount = async () => {
    setDeleting(true)
    try {
      const token = localStorage.getItem('token')
      const res = await fetch('/api/auth/account', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        localStorage.removeItem('userRole')
        localStorage.removeItem('accountType')
        localStorage.removeItem('signinAttempts')
        setUser(null)
        setDropdownOpen(false)
        setShowDeleteConfirm(false)
        navigate('/')
        window.location.reload()
      }
    } catch { /* ignore */ }
    setDeleting(false)
  }

  return (
    <>
      {menuOpen && <div className="menuOverlay" aria-hidden="true" onClick={() => setMenuOpen(false)} />}
      <header id="header" ref={headerRef}>
        <div className="headerContainer">
          <div className={`headerWrapper${menuOpen ? ' menuOpen' : ''}`}>
            <div className="headerLogo">
              <Link to="/">
                <img src="/Assets/imgs/Logo.png" alt="NEXI Logo" width="180" height="60" />
              </Link>
            </div>
            <div className="headerMenu">
              <button id="menuToggle" className="menuToggle" type="button" aria-label="Toggle menu" aria-controls="headerList" aria-expanded={menuOpen} ref={menuToggleRef} onClick={() => setMenuOpen(!menuOpen)}>
                <span></span><span></span><span></span>
              </button>
              <nav className="headerList" id="headerList" ref={headerListRef} aria-label="Main navigation">
                <ul>
                  <li><Link to="/">Home</Link></li>
                  <li><Link to="/about">About</Link></li>
                  <li><Link to="/departments">Departments</Link></li>
                  <li><Link to="/projects">Projects</Link></li>
                  <li><a href="#newsfeed" onClick={() => setMenuOpen(false)}>Newsfeed</a></li>
                  <li><a href="#footer" onClick={handleContactClick}>Contact</a></li>

                  {user?.role === 'admin' && (
                    <li><Link to="/admin">Admin</Link></li>
                  )}
                  {user && user.role !== 'admin' && (
                    <>
                      <li><Link to="/dashboard">Dashboard</Link></li>
                      <li><Link to="/resources">Resources</Link></li>
                    </>
                  )}

                  <li className="headerAuth">
                    {user ? (
                      <div className="headerUserActions">
                        <div className="headerDropdown" ref={dropdownRef}>
                          <button className="headerDropdownTrigger" type="button" onClick={() => setDropdownOpen(!dropdownOpen)} aria-expanded={dropdownOpen} aria-haspopup="true">
                            {user.avatar ? (
                              <img src={user.avatar} alt="" className="headerAvatar" />
                            ) : (
                              <span className="headerAvatarInitials">{getInitials(`${user.firstName || ''} ${user.lastName || ''}`)}</span>
                            )}
                            <span className="headerUserName">{user.fullName}</span>
                            <FontAwesomeIcon icon={faChevronDown} className={`headerDropdownArrow${dropdownOpen ? ' open' : ''}`} />
                          </button>
                          {dropdownOpen && (
                            <div className="headerDropdownMenu" role="menu">
                              <Link to="/profile" className="headerDropdownItem" role="menuitem" onClick={() => setDropdownOpen(false)}>
                                <FontAwesomeIcon icon={faUserPen} /> View Profile
                              </Link>
                              <div className="headerDropdownDivider" role="separator"></div>
                              <button className="headerDropdownItem headerDropdownDanger" type="button" role="menuitem" onClick={() => { setDropdownOpen(false); setShowDeleteConfirm(true) }}>
                                <FontAwesomeIcon icon={faTrashCan} /> Delete Account
                              </button>
                              <div className="headerDropdownDivider" role="separator"></div>
                              <button className="headerDropdownItem" type="button" role="menuitem" onClick={handleSignOut}>
                                <FontAwesomeIcon icon={faRightFromBracket} /> Log Out
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <Link to="/login" className="headerSignIn">
                        <FontAwesomeIcon icon={faUser} /> Sign In
                      </Link>
                    )}
                  </li>
                </ul>
              </nav>
            </div>
          </div>
        </div>
      </header>

      {/* Delete Account Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="deleteConfirmModal">
          <div className="deleteConfirmBackdrop" onClick={() => setShowDeleteConfirm(false)}></div>
          <div className="deleteConfirmPanel">
            <h3>Delete Account</h3>
            <p>Are you sure you want to permanently delete your account? This action cannot be undone.</p>
            <div className="deleteConfirmActions">
              <button className="deleteConfirmCancel" onClick={() => setShowDeleteConfirm(false)}>Cancel</button>
              <button className="deleteConfirmDelete" onClick={handleDeleteAccount} disabled={deleting}>{deleting ? 'Deleting...' : 'Delete'}</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default Header
