import { useState, useEffect } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBuilding, faUsers } from '@fortawesome/free-solid-svg-icons'

function getInitials(name) {
  if (!name) return '?'
  const parts = name.trim().split(/\s+/)
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
  return parts[0][0].toUpperCase()
}

function Departments() {
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/departments')
      .then(r => r.json())
      .then(d => { setDepartments(Array.isArray(d) ? d.filter(dept => dept.name !== 'None') : []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading) return <main className="departmentsPage"><p>Loading...</p></main>

  return (
    <main className="departmentsPage">
      <section className="departmentsHero">
        <div className="departmentsHeroContent">
          <h1>Departments & Committees</h1>
          <p>Our organization is composed of dedicated departments, each driving innovation and excellence in their respective areas.</p>
        </div>
      </section>

      <section className="departmentsBody">
        {departments.length > 0 ? (
          <div className="departmentsGrid">
            {departments.map((dept) => (
              <div key={dept._id} className="departmentCard">
                <div className="departmentCardIcon">
                  <FontAwesomeIcon icon={faBuilding} />
                </div>
                <h3>{dept.name}</h3>
                <p className="departmentDescription">{dept.description || 'No description available.'}</p>
                {dept.head && (
                  <div className="departmentHead">
                    <div className="departmentHeadAvatar">
                      {dept.head.avatar ? (
                        <img src={dept.head.avatar} alt="" />
                      ) : (
                        <span>{getInitials(`${dept.head.firstName || ''} ${dept.head.lastName || ''}`)}</span>
                      )}
                    </div>
                    <div className="departmentHeadInfo">
                      <span className="departmentHeadLabel">Department Head</span>
                      <span className="departmentHeadName">{dept.head.fullName || `${dept.head.firstName || ''} ${dept.head.lastName || ''}`}</span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="departmentsEmpty">
            <FontAwesomeIcon icon={faUsers} className="departmentsEmptyIcon" />
            <p>No departments available yet.</p>
          </div>
        )}
      </section>
    </main>
  )
}

export default Departments
