import { useState, useEffect } from 'react'
import { Link } from 'react-router'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faUserPen, faNewspaper, faCalendarDays, faArrowRight, faInbox } from '@fortawesome/free-solid-svg-icons'

function getInitials(name) {
  if (!name) return '?'
  const parts = name.trim().split(/\s+/)
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
  return parts[0][0].toUpperCase()
}

function Dashboard() {
  const [user, setUser] = useState(null)
  const [announcements, setAnnouncements] = useState([])
  const [events, setEvents] = useState([])

  useEffect(() => {
    try {
      const userStr = localStorage.getItem('user')
      if (userStr) setUser(JSON.parse(userStr))
    } catch {}

    const token = localStorage.getItem('token')
    const headers = token ? { Authorization: `Bearer ${token}` } : {}

    fetch('/api/announcements', { headers })
      .then(r => r.json())
      .then(d => setAnnouncements(Array.isArray(d) ? d : []))
      .catch(() => {})

    fetch('/api/events', { headers })
      .then(r => r.json())
      .then(d => setEvents(Array.isArray(d) ? d : []))
      .catch(() => {})
  }, [])

  return (
    <main className="dashboardPage">
      <section className="dashboardHero">
        <div className="dashboardHeroContent">
          <h1>Member Dashboard</h1>
          <p>Welcome back, {user?.fullName || 'Member'}. You are a <strong>{user?.role}</strong> in the <strong>{user?.department}</strong> department.</p>
        </div>
      </section>

      <section className="dashboardBody">
        {/* Profile Card — full width */}
        <div className="dashboardProfileCard">
          <div className="dashboardProfileLeft">
            {user?.avatar ? (
              <img src={user.avatar} alt="" className="dashboardAvatar" />
            ) : (
              <div className="dashboardAvatarPlaceholder">{getInitials(`${user?.firstName || ''} ${user?.lastName || ''}`)}</div>
            )}
            <div className="dashboardProfileInfo">
              <h2>{user?.fullName || 'Member'}</h2>
              <p>{user?.email}</p>
              <span className="dashboardDeptTag">{user?.department}</span>
            </div>
          </div>
          <Link to="/profile" className="dashboardCardLink">
            <FontAwesomeIcon icon={faUserPen} /> Edit Profile
          </Link>
        </div>

        <div className="dashboardGrid">
          {/* Announcements */}
          <div className="dashboardCard">
            <div className="dashboardCardHeader">
              <FontAwesomeIcon icon={faNewspaper} className="dashboardCardIcon" />
              <h2>Recent Announcements</h2>
            </div>
            {announcements.length > 0 ? (
              <div className="dashboardList">
                {announcements.slice(0, 3).map((ann, i) => (
                  <div key={ann._id || i} className="dashboardListItem">
                    <h3>{ann.title}</h3>
                    <p>{ann.type}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="dashboardEmptyState">
                <FontAwesomeIcon icon={faInbox} className="dashboardEmptyIcon" />
                <p>No announcements yet.</p>
              </div>
            )}
          </div>

          {/* Events */}
          <div className="dashboardCard">
            <div className="dashboardCardHeader">
              <FontAwesomeIcon icon={faCalendarDays} className="dashboardCardIcon" />
              <h2>Upcoming Events</h2>
            </div>
            {events.length > 0 ? (
              <div className="dashboardList">
                {events.slice(0, 3).map((evt, i) => (
                  <div key={evt._id || i} className="dashboardListItem">
                    <h3>{evt.title}</h3>
                    <p>{new Date(evt.date).toLocaleDateString()}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="dashboardEmptyState">
                <FontAwesomeIcon icon={faInbox} className="dashboardEmptyIcon" />
                <p>No upcoming events.</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Links */}
        <div className="dashboardQuickLinksSection">
          <h2>Quick Links</h2>
          <div className="dashboardQuickLinksGrid">
            <Link to="/resources" className="dashboardQuickLinkCard">
              <span className="dashboardQuickLinkLabel">Internal Resources</span>
              <FontAwesomeIcon icon={faArrowRight} className="dashboardQuickLinkArrow" />
            </Link>
            <Link to="/profile" className="dashboardQuickLinkCard">
              <span className="dashboardQuickLinkLabel">Edit Profile</span>
              <FontAwesomeIcon icon={faArrowRight} className="dashboardQuickLinkArrow" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}

export default Dashboard
