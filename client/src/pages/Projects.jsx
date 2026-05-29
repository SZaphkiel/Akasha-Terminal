import { useState, useEffect } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowRight, faClipboardList } from '@fortawesome/free-solid-svg-icons'

function Projects() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    const token = localStorage.getItem('token')
    const headers = token ? { Authorization: `Bearer ${token}` } : {}

    fetch('/api/projects', { headers })
      .then(r => r.json())
      .then(d => { setProjects(Array.isArray(d) ? d : []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const statusColors = {
    'planning': '#685BC7',
    'in-progress': '#1E22AA',
    'completed': '#3CDBC0',
    'on-hold': '#ff6b6b',
  }

  const statusLabels = {
    'planning': 'Planning',
    'in-progress': 'In Progress',
    'completed': 'Completed',
    'on-hold': 'On Hold',
  }

  const filteredProjects = projects.filter(p => {
    if (filter === 'all') return true
    return p.status === filter
  })

  if (loading) return <main className="projectsPage"><p>Loading...</p></main>

  return (
    <main className="projectsPage">
      <section className="projectsHero">
        <div className="projectsHeroContent">
          <h1>Projects & Initiatives</h1>
          <p>Discover our ongoing and completed initiatives that drive innovation and community impact.</p>
        </div>
      </section>

      <section className="projectsBody">
        <div className="projectsFilters">
          {[
            { key: 'all', label: 'All' },
            { key: 'planning', label: 'Planning' },
            { key: 'in-progress', label: 'In Progress' },
            { key: 'completed', label: 'Completed' },
            { key: 'on-hold', label: 'On Hold' },
          ].map(f => (
            <button
              key={f.key}
              className={`projectsFilterBtn${filter === f.key ? ' active' : ''}`}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>

        {filteredProjects.length === 0 ? (
          <div className="projectsEmptyState">
            <div className="projectsEmptyIcon">
              <FontAwesomeIcon icon={faClipboardList} />
            </div>
            <h3>No projects yet</h3>
            <p>Check back soon — new initiatives are on the way.</p>
          </div>
        ) : (
          <div className="projectsGrid">
            {filteredProjects.map(project => (
              <div className="projectCard" key={project._id}>
                <div className="projectHeader">
                  <span className="projectStatus" style={{ background: statusColors[project.status] || '#999' }}>
                    {statusLabels[project.status] || project.status}
                  </span>
                  {project.category && <span className="projectCategory">{project.category}</span>}
                </div>
                <h3>{project.title}</h3>
                {project.description && <p className="projectDesc">{project.description}</p>}
                <div className="projectMeta">
                  {project.lead && <span>Lead: {project.lead}</span>}
                  {project.department && <span>Dept: {project.department}</span>}
                  {project.startDate && <span>Start: {new Date(project.startDate).toLocaleDateString()}</span>}
                  {project.endDate && <span>End: {new Date(project.endDate).toLocaleDateString()}</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default Projects
