import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router'

const DEPARTMENTS = ["None", "Innovations", "Communications", "Finance", "Administrative", "Marketing", "Human Resource", "Logistics"]

function Admin() {
  const [user, setUser] = useState(null)
  const [tab, setTab] = useState('announcements')
  const [announcements, setAnnouncements] = useState([])
  const [events, setEvents] = useState([])
  const [users, setUsers] = useState([])
  const [departments, setDepartments] = useState([])
  const [resources, setResources] = useState([])
  const [projects, setProjects] = useState([])
  const [contents, setContents] = useState([])
  const [message, setMessage] = useState(null)
  const navigate = useNavigate()

  const token = localStorage.getItem('token')
  const authHeaders = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }

  useEffect(() => {
    if (!token) { navigate('/login'); return }
    try {
      const userStr = localStorage.getItem('user')
      if (userStr) {
        const u = JSON.parse(userStr)
        setUser(u)
        if (u.role !== 'admin') { navigate('/'); return }
      }
    } catch { navigate('/login') }
  }, [navigate, token])

  const loadData = (endpoint, setter) => {
    fetch(`/api/${endpoint}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setter(Array.isArray(d) ? d : []))
      .catch(() => {})
  }

  useEffect(() => { loadData('announcements', setAnnouncements) }, [])
  useEffect(() => { if (tab === 'events') loadData('events', setEvents) }, [tab])
  useEffect(() => { if (tab === 'members') loadData('auth/users', setUsers) }, [tab])
  useEffect(() => { if (tab === 'departments') loadData('departments', setDepartments) }, [tab])
  useEffect(() => { if (tab === 'resources') loadData('resources', setResources) }, [tab])
  useEffect(() => { if (tab === 'projects') loadData('projects', setProjects) }, [tab])
  useEffect(() => { if (tab === 'content') loadData('content', setContents) }, [tab])

  const deleteItem = async (endpoint, id) => {
    if (!confirm('Are you sure?')) return
    try {
      const res = await fetch(`/api/${endpoint}/${id}`, { method: 'DELETE', headers: authHeaders })
      if (res.ok) { setMessage({ type: 'success', text: 'Deleted successfully.' }); refreshData() }
      else { const data = await res.json(); setMessage({ type: 'error', text: data.error }) }
    } catch { setMessage({ type: 'error', text: 'Failed to delete.' }) }
  }

  const refreshData = () => {
    if (tab === 'announcements') loadData('announcements', setAnnouncements)
    if (tab === 'events') loadData('events', setEvents)
    if (tab === 'members') loadData('auth/users', setUsers)
    if (tab === 'departments') loadData('departments', setDepartments)
    if (tab === 'resources') loadData('resources', setResources)
    if (tab === 'projects') loadData('projects', setProjects)
    if (tab === 'content') loadData('content', setContents)
  }

  const updateUserRole = async (userId, newRole) => {
    try {
      const res = await fetch(`/api/auth/users/${userId}`, { method: 'PUT', headers: authHeaders, body: JSON.stringify({ role: newRole }) })
      if (res.ok) { setMessage({ type: 'success', text: 'User updated.' }); loadData('auth/users', setUsers) }
      else { const data = await res.json(); setMessage({ type: 'error', text: data.error }) }
    } catch { setMessage({ type: 'error', text: 'Failed to update user.' }) }
  }

  const updateUserDept = async (userId, newDept) => {
    try {
      const res = await fetch(`/api/auth/users/${userId}`, { method: 'PUT', headers: authHeaders, body: JSON.stringify({ department: newDept }) })
      if (res.ok) { setMessage({ type: 'success', text: 'User updated.' }); loadData('auth/users', setUsers) }
      else { const data = await res.json(); setMessage({ type: 'error', text: data.error }) }
    } catch { setMessage({ type: 'error', text: 'Failed to update user.' }) }
  }

  // ── Announcement state ──
  const [newAnn, setNewAnn] = useState({ title: '', details: '', type: 'General', visibility: 'public' })
  const [creating, setCreating] = useState(false)

  const createAnnouncement = async (e) => {
    e.preventDefault(); setCreating(true)
    try {
      const res = await fetch('/api/announcements', { method: 'POST', headers: authHeaders, body: JSON.stringify(newAnn) })
      if (res.ok) { setMessage({ type: 'success', text: 'Announcement created.' }); setNewAnn({ title: '', details: '', type: 'General', visibility: 'public' }); loadData('announcements', setAnnouncements) }
      else { const data = await res.json(); setMessage({ type: 'error', text: data.error }) }
    } catch { setMessage({ type: 'error', text: 'Failed to create.' }) }
    setCreating(false)
  }

  // ── Event state ──
  const [newEvent, setNewEvent] = useState({ title: '', details: '', category: 'meeting', date: '', time: '', visibility: 'public', location: '' })

  const createEvent = async (e) => {
    e.preventDefault(); setCreating(true)
    try {
      const res = await fetch('/api/events', { method: 'POST', headers: authHeaders, body: JSON.stringify(newEvent) })
      if (res.ok) { setMessage({ type: 'success', text: 'Event created.' }); setNewEvent({ title: '', details: '', category: 'meeting', date: '', time: '', visibility: 'public', location: '' }); loadData('events', setEvents) }
      else { const data = await res.json(); setMessage({ type: 'error', text: data.error }) }
    } catch { setMessage({ type: 'error', text: 'Failed to create.' }) }
    setCreating(false)
  }

  // ── Department state ──
  const [newDept, setNewDept] = useState({ name: '', description: '' })
  const [editingDept, setEditingDept] = useState(null)

  const createDepartment = async (e) => {
    e.preventDefault(); setCreating(true)
    try {
      const res = await fetch('/api/departments', { method: 'POST', headers: authHeaders, body: JSON.stringify(newDept) })
      if (res.ok) { setMessage({ type: 'success', text: 'Department created.' }); setNewDept({ name: '', description: '' }); loadData('departments', setDepartments) }
      else { const data = await res.json(); setMessage({ type: 'error', text: data.error }) }
    } catch { setMessage({ type: 'error', text: 'Failed to create department.' }) }
    setCreating(false)
  }

  const updateDepartment = async (e) => {
    e.preventDefault(); setCreating(true)
    try {
      const res = await fetch(`/api/departments/${editingDept._id}`, { method: 'PUT', headers: authHeaders, body: JSON.stringify({ name: editingDept.name, description: editingDept.description }) })
      if (res.ok) { setMessage({ type: 'success', text: 'Department updated.' }); setEditingDept(null); loadData('departments', setDepartments) }
      else { const data = await res.json(); setMessage({ type: 'error', text: data.error }) }
    } catch { setMessage({ type: 'error', text: 'Failed to update department.' }) }
    setCreating(false)
  }

  // ── Resource state ──
  const [newResource, setNewResource] = useState({ title: '', description: '', category: 'document', visibility: 'member', department: '' })
  const [uploading, setUploading] = useState(false)

  const handleFileUpload = async (e) => {
    e.preventDefault()
    const fileInput = e.target.elements.file
    const file = fileInput?.files?.[0]
    if (!file) { setMessage({ type: 'error', text: 'Please select a file.' }); return }

    if (file.size > 10 * 1024 * 1024) {
      setMessage({ type: 'error', text: 'File must be under 10MB.' }); return
    }

    setUploading(true)
    try {
      const reader = new FileReader()
      reader.onload = async () => {
        const base64 = reader.result
        const payload = {
          ...newResource,
          fileName: file.name,
          fileData: base64,
          fileSize: file.size,
          mimeType: file.type,
        }

        const res = await fetch('/api/resources', { method: 'POST', headers: authHeaders, body: JSON.stringify(payload) })
        if (res.ok) {
          setMessage({ type: 'success', text: 'Resource uploaded.' })
          setNewResource({ title: '', description: '', category: 'document', visibility: 'member', department: '' })
          fileInput.value = ''
          loadData('resources', setResources)
        } else {
          const data = await res.json()
          setMessage({ type: 'error', text: data.error })
        }
        setUploading(false)
      }
      reader.readAsDataURL(file)
    } catch {
      setMessage({ type: 'error', text: 'Failed to upload resource.' })
      setUploading(false)
    }
  }

  // ── Project state ──
  const [newProject, setNewProject] = useState({ title: '', description: '', status: 'planning', category: '', startDate: '', endDate: '', lead: '', department: '', visibility: 'public' })

  const createProject = async (e) => {
    e.preventDefault(); setCreating(true)
    try {
      const res = await fetch('/api/projects', { method: 'POST', headers: authHeaders, body: JSON.stringify(newProject) })
      if (res.ok) { setMessage({ type: 'success', text: 'Project created.' }); setNewProject({ title: '', description: '', status: 'planning', category: '', startDate: '', endDate: '', lead: '', department: '', visibility: 'public' }); loadData('projects', setProjects) }
      else { const data = await res.json(); setMessage({ type: 'error', text: data.error }) }
    } catch { setMessage({ type: 'error', text: 'Failed to create project.' }) }
    setCreating(false)
  }

  // ── Content state ──
  const [contentEdits, setContentEdits] = useState({})

  const updateContent = async (key) => {
    try {
      const value = contentEdits[key] ?? ''
      const res = await fetch(`/api/content/${encodeURIComponent(key)}`, { method: 'PUT', headers: authHeaders, body: JSON.stringify({ value }) })
      if (res.ok) { setMessage({ type: 'success', text: `Content "${key}" updated.` }); loadData('content', setContents) }
      else { const data = await res.json(); setMessage({ type: 'error', text: data.error }) }
    } catch { setMessage({ type: 'error', text: 'Failed to update content.' }) }
  }

  useEffect(() => {
    if (contents.length > 0) {
      const edits = {}
      contents.forEach(c => { edits[c.key] = c.value })
      setContentEdits(prev => ({ ...prev, ...edits }))
    }
  }, [contents])

  const tabs = [
    { id: 'announcements', label: 'Announcements' },
    { id: 'events', label: 'Events' },
    { id: 'members', label: 'Members' },
    { id: 'departments', label: 'Departments' },
    { id: 'resources', label: 'Resources' },
    { id: 'projects', label: 'Projects' },
    { id: 'content', label: 'Content' },
  ]

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / 1048576).toFixed(1) + ' MB'
  }

  return (
    <main className="adminPage">
      <h1>Admin Dashboard</h1>
      <p className="adminSubtitle">Manage content, members, departments, and resources.</p>

      <div className="adminTabs">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`adminTab${tab === t.id ? ' active' : ''}`}>{t.label}</button>
        ))}
      </div>

      {message && <p className={`adminMessage ${message.type}`}>{message.text}</p>}

      <div className="adminCard">
        {/* ── ANNOUNCEMENTS TAB ── */}
        {tab === 'announcements' && (
          <>
            <h2>Create Announcement</h2>
            <form onSubmit={createAnnouncement} className="adminForm">
              <div><label className="adminLabel">Title</label><input className="adminInput" required value={newAnn.title} onChange={e => setNewAnn({ ...newAnn, title: e.target.value })} /></div>
              <div><label className="adminLabel">Details</label><textarea className="adminTextarea" value={newAnn.details} onChange={e => setNewAnn({ ...newAnn, details: e.target.value })} /></div>
              <div className="adminFormRow">
                <div><label className="adminLabel">Type</label><select className="adminInput" value={newAnn.type} onChange={e => setNewAnn({ ...newAnn, type: e.target.value })}><option>General</option><option>School</option><option>IT Exclusive</option></select></div>
                <div><label className="adminLabel">Visibility</label><select className="adminInput" value={newAnn.visibility} onChange={e => setNewAnn({ ...newAnn, visibility: e.target.value })}><option value="public">Public</option><option value="member">Member</option><option value="department">Department</option></select></div>
              </div>
              <button type="submit" disabled={creating} className="adminBtn">{creating ? 'Creating...' : 'Create'}</button>
            </form>
            <h2>All Announcements ({announcements.length})</h2>
            {announcements.length === 0 ? <p className="adminEmpty">No announcements.</p> : (
              <table className="adminTable">
                <thead><tr><th>Title</th><th>Type</th><th>Vis</th><th>Actions</th></tr></thead>
                <tbody>{announcements.map(a => (
                  <tr key={a._id}><td data-label="Title">{a.title}</td><td data-label="Type">{a.type}</td><td data-label="Vis">{a.visibility || 'public'}</td><td><button onClick={() => deleteItem('announcements', a._id)} className="adminDeleteBtn">Delete</button></td></tr>
                ))}</tbody>
              </table>
            )}
          </>
        )}

        {/* ── EVENTS TAB ── */}
        {tab === 'events' && (
          <>
            <h2>Create Event</h2>
            <form onSubmit={createEvent} className="adminForm">
              <div><label className="adminLabel">Title</label><input className="adminInput" required value={newEvent.title} onChange={e => setNewEvent({ ...newEvent, title: e.target.value })} /></div>
              <div><label className="adminLabel">Details</label><textarea className="adminTextarea" value={newEvent.details} onChange={e => setNewEvent({ ...newEvent, details: e.target.value })} /></div>
              <div className="adminFormRow3">
                <div><label className="adminLabel">Date</label><input className="adminInput" type="date" required value={newEvent.date} onChange={e => setNewEvent({ ...newEvent, date: e.target.value })} /></div>
                <div><label className="adminLabel">Time</label><input className="adminInput" type="time" value={newEvent.time} onChange={e => setNewEvent({ ...newEvent, time: e.target.value })} /></div>
                <div><label className="adminLabel">Category</label><select className="adminInput" value={newEvent.category} onChange={e => setNewEvent({ ...newEvent, category: e.target.value })}><option>meeting</option><option>workshop</option><option>social</option><option>holiday</option></select></div>
              </div>
              <div className="adminFormRow">
                <div><label className="adminLabel">Location</label><input className="adminInput" value={newEvent.location} onChange={e => setNewEvent({ ...newEvent, location: e.target.value })} /></div>
                <div><label className="adminLabel">Visibility</label><select className="adminInput" value={newEvent.visibility} onChange={e => setNewEvent({ ...newEvent, visibility: e.target.value })}><option value="public">Public</option><option value="member">Member</option><option value="department">Department</option></select></div>
              </div>
              <button type="submit" disabled={creating} className="adminBtn">{creating ? 'Creating...' : 'Create'}</button>
            </form>
            <h2>All Events ({events.length})</h2>
            {events.length === 0 ? <p className="adminEmpty">No events.</p> : (
              <table className="adminTable">
                <thead><tr><th>Title</th><th>Date</th><th>Vis</th><th>Actions</th></tr></thead>
                <tbody>{events.map(e => (
                  <tr key={e._id}><td data-label="Title">{e.title}</td><td data-label="Date">{new Date(e.date).toLocaleDateString()}</td><td data-label="Vis">{e.visibility || 'public'}</td><td><button onClick={() => deleteItem('events', e._id)} className="adminDeleteBtn">Delete</button></td></tr>
                ))}</tbody>
              </table>
            )}
          </>
        )}

        {/* ── MEMBERS TAB ── */}
        {tab === 'members' && (
          <>
            <h2>Members ({users.length})</h2>
            {users.length === 0 ? <p className="adminEmpty">No members.</p> : (
              <table className="adminTable">
                <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Dept</th><th>Actions</th></tr></thead>
                <tbody>{users.map(u => (
                  <tr key={u._id}>
                    <td data-label="Name">{u.fullName || `${u.firstName || ''} ${u.lastName || ''}`}</td>
                    <td data-label="Email">{u.email}</td>
                    <td data-label="Role"><select value={u.role} onChange={e => updateUserRole(u._id, e.target.value)}><option value="member">Member</option><option value="admin">Admin</option></select></td>
                    <td data-label="Dept"><select value={u.department} onChange={e => updateUserDept(u._id, e.target.value)}>{DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}</select></td>
                    <td><button onClick={() => deleteItem('auth/users', u._id)} className="adminDeleteBtn">Delete</button></td>
                  </tr>
                ))}</tbody>
              </table>
            )}
          </>
        )}

        {/* ── DEPARTMENTS TAB ── */}
        {tab === 'departments' && (
          <>
            <h2>{editingDept ? 'Edit Department' : 'Create Department'}</h2>
            <form onSubmit={editingDept ? updateDepartment : createDepartment} className="adminForm">
              <div><label className="adminLabel">Name</label><input className="adminInput" required value={editingDept ? editingDept.name : newDept.name} onChange={e => editingDept ? setEditingDept({ ...editingDept, name: e.target.value }) : setNewDept({ ...newDept, name: e.target.value })} /></div>
              <div><label className="adminLabel">Description</label><textarea className="adminTextarea" value={editingDept ? editingDept.description : newDept.description} onChange={e => editingDept ? setEditingDept({ ...editingDept, description: e.target.value }) : setNewDept({ ...newDept, description: e.target.value })} /></div>
              <div className="adminFormRow">
                <button type="submit" disabled={creating} className="adminBtn">{creating ? 'Saving...' : (editingDept ? 'Update' : 'Create')}</button>
                {editingDept && <button type="button" className="adminBtn adminBtnCancel" onClick={() => setEditingDept(null)}>Cancel</button>}
              </div>
            </form>
            <h2>All Departments ({departments.length})</h2>
            {departments.length === 0 ? <p className="adminEmpty">No departments.</p> : (
              <table className="adminTable">
                <thead><tr><th>Name</th><th>Description</th><th>Actions</th></tr></thead>
                <tbody>{departments.map(d => (
                  <tr key={d._id}>
                    <td data-label="Name">{d.name}</td>
                    <td data-label="Description">{d.description || '-'}</td>
                    <td>
                      <button onClick={() => setEditingDept(d)} className="adminEditBtn">Edit</button>
                      <button onClick={() => deleteItem('departments', d._id)} className="adminDeleteBtn">Delete</button>
                    </td>
                  </tr>
                ))}</tbody>
              </table>
            )}
          </>
        )}

        {/* ── RESOURCES TAB ── */}
        {tab === 'resources' && (
          <>
            <h2>Upload Resource</h2>
            <form onSubmit={handleFileUpload} className="adminForm">
              <div><label className="adminLabel">Title</label><input className="adminInput" required value={newResource.title} onChange={e => setNewResource({ ...newResource, title: e.target.value })} /></div>
              <div><label className="adminLabel">Description</label><textarea className="adminTextarea" value={newResource.description} onChange={e => setNewResource({ ...newResource, description: e.target.value })} /></div>
              <div className="adminFormRow3">
                <div><label className="adminLabel">Category</label><select className="adminInput" value={newResource.category} onChange={e => setNewResource({ ...newResource, category: e.target.value })}><option value="document">Document</option><option value="presentation">Presentation</option><option value="spreadsheet">Spreadsheet</option><option value="image">Image</option><option value="other">Other</option></select></div>
                <div><label className="adminLabel">Visibility</label><select className="adminInput" value={newResource.visibility} onChange={e => setNewResource({ ...newResource, visibility: e.target.value })}><option value="member">Member</option><option value="department">Department</option></select></div>
                <div><label className="adminLabel">Department</label><select className="adminInput" value={newResource.department} onChange={e => setNewResource({ ...newResource, department: e.target.value })}><option value="">All</option>{DEPARTMENTS.filter(d => d !== 'None').map(d => <option key={d} value={d}>{d}</option>)}</select></div>
              </div>
              <div><label className="adminLabel">File (max 10MB)</label><input className="adminInput" type="file" name="file" required /></div>
              <button type="submit" disabled={uploading} className="adminBtn">{uploading ? 'Uploading...' : 'Upload'}</button>
            </form>
            <h2>All Resources ({resources.length})</h2>
            {resources.length === 0 ? <p className="adminEmpty">No resources uploaded.</p> : (
              <table className="adminTable">
                <thead><tr><th>Title</th><th>File</th><th>Size</th><th>Category</th><th>Actions</th></tr></thead>
                <tbody>{resources.map(r => (
                  <tr key={r._id}>
                    <td data-label="Title">{r.title}</td>
                    <td data-label="File">{r.fileName}</td>
                    <td data-label="Size">{formatSize(r.fileSize)}</td>
                    <td data-label="Category">{r.category}</td>
                    <td><button onClick={() => deleteItem('resources', r._id)} className="adminDeleteBtn">Delete</button></td>
                  </tr>
                ))}</tbody>
              </table>
            )}
          </>
        )}

        {/* ── PROJECTS TAB ── */}
        {tab === 'projects' && (
          <>
            <h2>Create Project</h2>
            <form onSubmit={createProject} className="adminForm">
              <div><label className="adminLabel">Title</label><input className="adminInput" required value={newProject.title} onChange={e => setNewProject({ ...newProject, title: e.target.value })} /></div>
              <div><label className="adminLabel">Description</label><textarea className="adminTextarea" value={newProject.description} onChange={e => setNewProject({ ...newProject, description: e.target.value })} /></div>
              <div className="adminFormRow3">
                <div><label className="adminLabel">Status</label><select className="adminInput" value={newProject.status} onChange={e => setNewProject({ ...newProject, status: e.target.value })}><option value="planning">Planning</option><option value="in-progress">In Progress</option><option value="completed">Completed</option><option value="on-hold">On Hold</option></select></div>
                <div><label className="adminLabel">Category</label><input className="adminInput" value={newProject.category} onChange={e => setNewProject({ ...newProject, category: e.target.value })} placeholder="e.g. Research, Community" /></div>
                <div><label className="adminLabel">Visibility</label><select className="adminInput" value={newProject.visibility} onChange={e => setNewProject({ ...newProject, visibility: e.target.value })}><option value="public">Public</option><option value="member">Member</option></select></div>
              </div>
              <div className="adminFormRow3">
                <div><label className="adminLabel">Start Date</label><input className="adminInput" type="date" value={newProject.startDate} onChange={e => setNewProject({ ...newProject, startDate: e.target.value })} /></div>
                <div><label className="adminLabel">End Date</label><input className="adminInput" type="date" value={newProject.endDate} onChange={e => setNewProject({ ...newProject, endDate: e.target.value })} /></div>
                <div><label className="adminLabel">Lead</label><input className="adminInput" value={newProject.lead} onChange={e => setNewProject({ ...newProject, lead: e.target.value })} /></div>
              </div>
              <div><label className="adminLabel">Department</label><select className="adminInput" value={newProject.department} onChange={e => setNewProject({ ...newProject, department: e.target.value })}><option value="">None</option>{DEPARTMENTS.filter(d => d !== 'None').map(d => <option key={d} value={d}>{d}</option>)}</select></div>
              <button type="submit" disabled={creating} className="adminBtn">{creating ? 'Creating...' : 'Create'}</button>
            </form>
            <h2>All Projects ({projects.length})</h2>
            {projects.length === 0 ? <p className="adminEmpty">No projects.</p> : (
              <table className="adminTable">
                <thead><tr><th>Title</th><th>Status</th><th>Category</th><th>Vis</th><th>Actions</th></tr></thead>
                <tbody>{projects.map(p => (
                  <tr key={p._id}>
                    <td data-label="Title">{p.title}</td>
                    <td data-label="Status">{p.status}</td>
                    <td data-label="Category">{p.category || '-'}</td>
                    <td data-label="Vis">{p.visibility}</td>
                    <td><button onClick={() => deleteItem('projects', p._id)} className="adminDeleteBtn">Delete</button></td>
                  </tr>
                ))}</tbody>
              </table>
            )}
          </>
        )}

        {/* ── CONTENT TAB ── */}
        {tab === 'content' && (
          <>
            <h2>Site Content Management</h2>
            <p className="adminEmpty" style={{ marginBottom: '16px' }}>Edit the text content that appears on public pages. Changes take effect immediately.</p>
            <div className="contentEditorList">
              {[
                { key: 'hero_title', label: 'Hero Title', type: 'input' },
                { key: 'hero_subtitle', label: 'Hero Subtitle', type: 'input' },
                { key: 'hero_description', label: 'Hero Description', type: 'textarea' },
                { key: 'about_heading', label: 'About Page Heading', type: 'input' },
                { key: 'about_subheading', label: 'About Page Subheading', type: 'input' },
                { key: 'mission_text', label: 'Mission Text', type: 'textarea' },
                { key: 'vision_text', label: 'Vision Text', type: 'textarea' },
              ].map(field => (
                <div className="contentField" key={field.key}>
                  <label className="adminLabel">{field.label} <span className="contentKey">({field.key})</span></label>
                  {field.type === 'textarea' ? (
                    <textarea className="adminTextarea" style={{ height: '100px' }} value={contentEdits[field.key] || ''} onChange={e => setContentEdits({ ...contentEdits, [field.key]: e.target.value })} />
                  ) : (
                    <input className="adminInput" value={contentEdits[field.key] || ''} onChange={e => setContentEdits({ ...contentEdits, [field.key]: e.target.value })} />
                  )}
                  <button className="adminBtn" style={{ marginTop: '8px' }} onClick={() => updateContent(field.key)}>Save</button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  )
}

export default Admin
