import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCamera, faCheck, faXmark, faMagnifyingGlassPlus, faMagnifyingGlassMinus, faUser, faEnvelope, faBuilding, faShield, faSave, faTrashCan } from '@fortawesome/free-solid-svg-icons'

const DEPARTMENTS = ["None", "Innovations", "Communications", "Finance", "Administrative", "Marketing", "Human Resource", "Logistics"]

function getInitials(name) {
  if (!name) return '?'
  const parts = name.trim().split(/\s+/)
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
  return parts[0][0].toUpperCase()
}

// Compress image using Canvas API
function compressImage(file, maxWidth = 400, quality = 0.85) {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        let { width, height } = img

        if (width > maxWidth) {
          height = (maxWidth / width) * height
          width = maxWidth
        }

        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.src = e.target.result
    }
    reader.readAsDataURL(file)
  })
}

// Crop Modal Component
function CropModal({ imageSrc, onCrop, onCancel }) {
  const containerRef = useRef(null)
  const [scale, setScale] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const [imgDimensions, setImgDimensions] = useState({ width: 0, height: 0 })
  const cropSize = 280

  useEffect(() => {
    const img = new Image()
    img.onload = () => {
      const maxDim = cropSize * 1.5
      let w = img.width, h = img.height
      if (w > maxDim || h > maxDim) {
        const ratio = Math.min(maxDim / w, maxDim / h)
        w *= ratio
        h *= ratio
      }
      setImgDimensions({ width: w, height: h })
      setScale(1)
      setOffset({ x: 0, y: 0 })
    }
    img.src = imageSrc
  }, [imageSrc])

  const handleMouseDown = (e) => {
    e.preventDefault()
    setIsDragging(true)
    setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y })
  }

  const handleMouseMove = useCallback((e) => {
    if (!isDragging) return
    setOffset({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y })
  }, [isDragging, dragStart])

  const handleMouseUp = useCallback(() => setIsDragging(false), [])

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove)
      window.addEventListener('mouseup', handleMouseUp)
      return () => {
        window.removeEventListener('mousemove', handleMouseMove)
        window.removeEventListener('mouseup', handleMouseUp)
      }
    }
  }, [isDragging, handleMouseMove, handleMouseUp])

  const handleTouchStart = (e) => {
    setIsDragging(true)
    setDragStart({ x: e.touches[0].clientX - offset.x, y: e.touches[0].clientY - offset.y })
  }

  const handleTouchMove = (e) => {
    if (!isDragging) return
    e.preventDefault()
    setOffset({ x: e.touches[0].clientX - dragStart.x, y: e.touches[0].clientY - dragStart.y })
  }

  const handleCrop = () => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = cropSize * 2
      canvas.height = cropSize * 2
      const ctx = canvas.getContext('2d')

      const scaledW = imgDimensions.width * scale
      const scaledH = imgDimensions.height * scale
      const srcX = (scaledW - cropSize) / 2 - offset.x
      const srcY = (scaledH - cropSize) / 2 - offset.y

      ctx.drawImage(img, srcX, srcY, scaledW, scaledH, 0, 0, cropSize * 2, cropSize * 2)

      ctx.globalCompositeOperation = 'destination-in'
      ctx.beginPath()
      ctx.arc(cropSize, cropSize, cropSize, 0, Math.PI * 2)
      ctx.fill()

      onCrop(canvas.toDataURL('image/jpeg', 0.9))
    }
    img.src = imageSrc
  }

  const scaledW = imgDimensions.width * scale
  const scaledH = imgDimensions.height * scale

  return (
    <div className="cropModal" onMouseMove={handleMouseMove} onMouseUp={handleMouseUp}>
      <div className="cropBackdrop" onClick={onCancel}></div>
      <div className="cropPanel">
        <h3>Crop Your Photo</h3>
        <p className="cropHint">Drag to position, use buttons to zoom</p>

        <div className="cropViewport" ref={containerRef}>
          <div
            className="cropImageWrapper"
            style={{
              width: scaledW,
              height: scaledH,
              transform: `translate(${offset.x}px, ${offset.y}px)`,
              cursor: isDragging ? 'grabbing' : 'grab',
            }}
            onMouseDown={handleMouseDown}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={() => setIsDragging(false)}
          >
            <img src={imageSrc} alt="Crop preview" draggable={false} />
          </div>
          <div className="cropCircle" style={{ width: cropSize, height: cropSize }}></div>
        </div>

        <div className="cropControls">
          <button type="button" onClick={() => setScale(s => Math.max(0.5, s - 0.15))} className="cropZoomBtn">
            <FontAwesomeIcon icon={faMagnifyingGlassMinus} /> Zoom Out
          </button>
          <span className="cropScaleLabel">{Math.round(scale * 100)}%</span>
          <button type="button" onClick={() => setScale(s => Math.min(3, s + 0.15))} className="cropZoomBtn">
            <FontAwesomeIcon icon={faMagnifyingGlassPlus} /> Zoom In
          </button>
        </div>

        <div className="cropActions">
          <button type="button" onClick={onCancel} className="cropCancelBtn">
            <FontAwesomeIcon icon={faXmark} /> Cancel
          </button>
          <button type="button" onClick={handleCrop} className="cropApplyBtn">
            <FontAwesomeIcon icon={faCheck} /> Apply
          </button>
        </div>
      </div>
    </div>
  )
}

function Profile() {
  const [user, setUser] = useState(null)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [department, setDepartment] = useState('')
  const [avatar, setAvatar] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null)
  const [cropImage, setCropImage] = useState(null)
  const fileInputRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) { navigate('/login'); return }

    fetch('/api/auth/profile', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => { if (!r.ok) throw new Error(); return r.json() })
      .then(data => {
        setUser(data)
        setFirstName(data.firstName || '')
        setLastName(data.lastName || '')
        setDepartment(data.department || 'None')
        setAvatar(data.avatar || '')
      })
      .catch(() => navigate('/login'))
  }, [navigate])

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setMessage({ type: 'error', text: 'Please select an image file.' })
      return
    }
    const compressed = await compressImage(file, 400, 0.85)
    setCropImage(compressed)
    e.target.value = ''
  }

  const handleCropApply = (croppedDataUrl) => {
    setAvatar(croppedDataUrl)
    setCropImage(null)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true); setMessage(null)
    const token = localStorage.getItem('token')
    try {
      const body = { firstName, lastName }
      if (user.role === 'admin') body.department = department
      body.avatar = avatar

      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(body)
      })
      const data = await res.json()
      if (!res.ok) { setMessage({ type: 'error', text: data.error }); setSaving(false); return }

      const fullName = `${firstName} ${lastName}`
      const updatedUser = { ...user, firstName, lastName, fullName, avatar }
      if (user.role === 'admin') updatedUser.department = department
      localStorage.setItem('user', JSON.stringify(updatedUser))
      setUser(updatedUser)
      setMessage({ type: 'success', text: 'Profile updated!' })
    } catch { setMessage({ type: 'error', text: 'Failed to update profile.' }) }
    setSaving(false)
  }

  if (!user) return <main className="profilePage"><p>Loading...</p></main>

  return (
    <main className="profilePage">
      <h1>Edit Profile</h1>

      {cropImage && (
        <CropModal imageSrc={cropImage} onCrop={handleCropApply} onCancel={() => setCropImage(null)} />
      )}

      <form onSubmit={handleSave} className="profileForm">
        {/* Avatar */}
        <div className="profileSection">
          <div className="profileSectionHeader">
            <FontAwesomeIcon icon={faCamera} className="profileSectionIcon" />
            <span>Profile Photo</span>
          </div>
          <div className="profileAvatarRow">
            <div className="profileAvatarPreview" onClick={() => fileInputRef.current?.click()}>
              {avatar ? (
                <img src={avatar} alt="Avatar preview" />
              ) : (
                <span className="profileAvatarInitials">{getInitials(`${firstName} ${lastName}`)}</span>
              )}
              <div className="profileAvatarOverlay">
                <FontAwesomeIcon icon={faCamera} />
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              style={{ display: 'none' }}
            />
            <div className="profileAvatarInfo">
              <p className="profileAvatarHint">Click to upload a profile picture</p>
              <p className="profileAvatarHint">JPG, PNG — max 2MB</p>
              {avatar && (
                <button type="button" className="profileRemoveAvatar" onClick={() => setAvatar('')}>
                  <FontAwesomeIcon icon={faTrashCan} /> Remove avatar
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Name */}
        <div className="profileSection">
          <div className="profileSectionHeader">
            <FontAwesomeIcon icon={faUser} className="profileSectionIcon" />
            <span>Personal Information</span>
          </div>
          <div className="profileFieldRow">
            <div className="profileField">
              <label htmlFor="profileFirst">First Name</label>
              <div className="profileInputWrapper">
                <FontAwesomeIcon icon={faUser} className="profileInputIcon" />
                <input type="text" id="profileFirst" value={firstName} onChange={e => setFirstName(e.target.value)} required />
              </div>
            </div>
            <div className="profileField">
              <label htmlFor="profileLast">Last Name</label>
              <div className="profileInputWrapper">
                <FontAwesomeIcon icon={faUser} className="profileInputIcon" />
                <input type="text" id="profileLast" value={lastName} onChange={e => setLastName(e.target.value)} required />
              </div>
            </div>
          </div>
        </div>

        {/* Account */}
        <div className="profileSection">
          <div className="profileSectionHeader">
            <FontAwesomeIcon icon={faEnvelope} className="profileSectionIcon" />
            <span>Account Details</span>
          </div>

          <div className="profileField">
            <label htmlFor="profileEmail">Email</label>
            <div className="profileInputWrapper">
              <FontAwesomeIcon icon={faEnvelope} className="profileInputIcon" />
              <input type="email" id="profileEmail" value={user.email || ''} disabled />
            </div>
          </div>

          {user.role === 'admin' && (
            <div className="profileField">
              <label htmlFor="profileDept">Department</label>
              <div className="profileInputWrapper">
                <FontAwesomeIcon icon={faBuilding} className="profileInputIcon" />
                <select id="profileDept" value={department} onChange={e => setDepartment(e.target.value)}>
                  {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
            </div>
          )}

          <div className="profileField">
            <label>Role</label>
            <div className="profileInputWrapper">
              <FontAwesomeIcon icon={faShield} className="profileInputIcon" />
              <input type="text" value={user.role} disabled style={{ textTransform: 'capitalize' }} />
            </div>
          </div>
        </div>

        {message && <p className={`profileMessage ${message.type}`}>{message.text}</p>}
        <button type="submit" disabled={saving} className="profileSubmit">
          <FontAwesomeIcon icon={faSave} /> {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </main>
  )
}

export default Profile
