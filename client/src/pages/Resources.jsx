import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faDownload, faFileArrowDown, faInbox } from '@fortawesome/free-solid-svg-icons'

function Resources() {
  const [resources, setResources] = useState([])
  const [user, setUser] = useState(null)
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    try {
      const userStr = localStorage.getItem('user')
      if (userStr) setUser(JSON.parse(userStr))
    } catch {}

    const token = localStorage.getItem('token')
    if (!token) { navigate('/login'); return }

    fetch('/api/resources', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => { setResources(Array.isArray(d) ? d : []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [navigate])

  const downloadFile = (resource) => {
    const link = document.createElement('a')
    link.href = resource.fileData
    link.download = resource.fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / 1048576).toFixed(1) + ' MB'
  }

  const getFileIcon = (mimeType) => {
    if (mimeType.includes('pdf')) return '📄'
    if (mimeType.includes('word') || mimeType.includes('document')) return '📝'
    if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return '📊'
    if (mimeType.includes('spreadsheet') || mimeType.includes('excel')) return '📈'
    if (mimeType.includes('image')) return '🖼️'
    return '📎'
  }

  const filteredResources = resources.filter(r => {
    if (filter === 'all') return true
    if (filter === 'department') return r.department === user?.department
    return r.category === filter
  })

  if (loading) return <main className="resourcesPage"><p>Loading...</p></main>

  return (
    <main className="resourcesPage">
      <section className="resourcesHero">
        <div className="resourcesHeroContent">
          <h1>Internal Resources</h1>
          <p>Access files and documents shared with members of the organization.</p>
        </div>
      </section>

      <section className="resourcesBody">
        <div className="resourcesFilters">
          {[
            { key: 'all', label: 'All' },
            { key: 'department', label: 'My Department' },
            { key: 'document', label: 'Documents' },
            { key: 'presentation', label: 'Presentations' },
            { key: 'spreadsheet', label: 'Spreadsheets' },
          ].map(f => (
            <button
              key={f.key}
              className={`resourcesFilterBtn${filter === f.key ? ' active' : ''}`}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>

        {filteredResources.length === 0 ? (
          <div className="resourcesEmptyState">
            <div className="resourcesEmptyIcon">
              <FontAwesomeIcon icon={faFileArrowDown} />
            </div>
            <h3>No resources yet</h3>
            <p>Shared files and documents will appear here once uploaded by administrators.</p>
          </div>
        ) : (
          <div className="resourcesGrid">
            {filteredResources.map(resource => (
              <div className="resourceCard" key={resource._id}>
                <div className="resourceIcon">{getFileIcon(resource.mimeType)}</div>
                <div className="resourceInfo">
                  <h3>{resource.title}</h3>
                  <p className="resourceMeta">{resource.fileName} • {formatSize(resource.fileSize)}</p>
                  {resource.description && <p className="resourceDesc">{resource.description}</p>}
                  <div className="resourceTags">
                    <span className="resourceTag">{resource.category}</span>
                    {resource.department && <span className="resourceTag">{resource.department}</span>}
                    <span className="resourceTag">{resource.visibility}</span>
                  </div>
                  <p className="resourceUploader">Uploaded by {resource.uploadedBy?.fullName || 'Unknown'}</p>
                </div>
                <button className="resourceDownloadBtn" onClick={() => downloadFile(resource)}>
                  <FontAwesomeIcon icon={faDownload} /> Download
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default Resources
