import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router'

function Home() {
  const monthYearRef = useRef(null)
  const calendarDaysRef = useRef(null)
  const eventListRef = useRef(null)

  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDay, setSelectedDay] = useState(null)
  const [currentView, setCurrentView] = useState('month')
  const [apiEvents, setApiEvents] = useState([])
  const [announcements, setAnnouncements] = useState([])
  const [heroContent, setHeroContent] = useState({
    hero_title: 'Next Evolution Executives and Innovator\'s Network',
    hero_subtitle: '- NEXI Network',
    hero_description: 'We, the members of the Next Evolution Executives and Innovators\' Network, bounded together at the center of common interests and principles, believing in the essence of integrity and excellence as potential industry leaders, promoting research and development for sustainable technological innovations, and establishing impacts to the Institution and the Organization, do hereby ordain and promulgate this constitution so that our vision and mission be realized to the full extent.',
  })

  const today = new Date()

  // Fetch events from API
  useEffect(() => {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth() + 1
    const token = localStorage.getItem('token')
    const headers = token ? { Authorization: `Bearer ${token}` } : {}

    fetch(`/api/events?year=${year}&month=${month}`, { headers })
      .then(res => res.json())
      .then(data => setApiEvents(Array.isArray(data) ? data : []))
      .catch(() => setApiEvents([]))
  }, [currentDate])

  // Fetch announcements from API
  useEffect(() => {
    const token = localStorage.getItem('token')
    const headers = token ? { Authorization: `Bearer ${token}` } : {}

    fetch('/api/announcements', { headers })
      .then(res => res.json())
      .then(data => setAnnouncements(Array.isArray(data) ? data : []))
      .catch(() => setAnnouncements([]))
  }, [])

  // Fetch hero content from API
  useEffect(() => {
    fetch('/api/content/bulk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ keys: ['hero_title', 'hero_subtitle', 'hero_description'] })
    })
    .then(r => r.json())
    .then(data => {
      if (data && typeof data === 'object') {
        setHeroContent(prev => ({ ...prev, ...data }))
      }
    })
    .catch(() => {})
  }, [])

  // Build events map from API data
  const events = {}
  apiEvents.forEach(evt => {
    const d = new Date(evt.date)
    const key = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
    if (!events[key]) events[key] = []
    events[key].push(evt)
  })

  // Calendar logic
  useEffect(() => {
    renderCalendar()
  }, [currentDate, currentView, selectedDay, apiEvents])

  function renderCalendar() {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    const monthNames = ["January","February","March","April","May","June","July","August","September","October","November","December"]
    
    if (monthYearRef.current) {
      monthYearRef.current.textContent = `${monthNames[month]} ${year}`
    }

    const firstDay = (new Date(year, month, 1).getDay() + 6) % 7
    const lastDate = new Date(year, month + 1, 0).getDate()

    if (calendarDaysRef.current) {
      let html = ''
      for (let i = 0; i < firstDay; i++) html += '<div></div>'
      
      for (let day = 1; day <= lastDate; day++) {
        const dateKey = `${year}-${month+1}-${day}`
        const hasEvent = !!events[dateKey]
        const isSelected = selectedDay === dateKey
        const isToday = dateKey === `${today.getFullYear()}-${today.getMonth()+1}-${today.getDate()}`
        
        let ariaLabel = `${day} ${monthNames[month]} ${year}`
        if (isToday) ariaLabel += ', today'
        if (hasEvent) ariaLabel += ', has events'
        
        html += `<div class="day${isSelected ? ' active' : ''}${hasEvent ? ' hasEvent' : ''}${isToday ? ' today' : ''}" 
          data-date="${dateKey}" 
          role="gridcell" 
          tabindex="0"
          aria-label="${ariaLabel}"
        >${day}${hasEvent ? '<span class="eventDot" aria-hidden="true"></span>' : ''}</div>`
      }
      calendarDaysRef.current.innerHTML = html

      calendarDaysRef.current.querySelectorAll('.day').forEach(dayEl => {
        dayEl.addEventListener('click', () => {
          const date = dayEl.dataset.date
          setSelectedDay(prev => prev === date ? null : date)
        })
      })
    }

    renderEvents()
  }

  function renderEvents() {
    if (!eventListRef.current) return

    if (selectedDay) {
      const dayEvents = events[selectedDay]
      if (!dayEvents) {
        eventListRef.current.innerHTML = '<div class="noEvents" role="status">No events on this day.</div>'
        return
      }
      eventListRef.current.innerHTML = dayEvents.map(evt => `
        <div class="eventItem" role="article" aria-label="${evt.title}">
          <div class="eventDate" aria-hidden="true">${new Date(evt.date).getDate()}</div>
          <div class="eventInfo"><h3>${evt.title}</h3><p>${evt.details || ''}</p></div>
          <div class="eventTime"><span>${evt.time || evt.subtitle || ''}</span><span>${evt.location || ''}</span></div>
        </div>
      `).join('')
      return
    }

    const monthEvents = apiEvents.filter(evt => {
      const d = new Date(evt.date)
      return d.getMonth() === currentDate.getMonth() && d.getFullYear() === currentDate.getFullYear()
    }).sort((a, b) => new Date(a.date) - new Date(b.date))

    if (!monthEvents.length) {
      eventListRef.current.innerHTML = '<div class="noEvents" role="status">No events scheduled for this month.</div>'
      return
    }

    eventListRef.current.innerHTML = monthEvents.map(evt => {
      const d = new Date(evt.date)
      return `
        <div class="eventItem" role="article" aria-label="${evt.title}">
          <div class="eventDate" aria-hidden="true">${d.getDate()}</div>
          <div class="eventInfo"><h3>${evt.title}</h3><p>${evt.details || ''}</p></div>
          <div class="eventTime"><span>${evt.time || evt.subtitle || ''}</span><span>${evt.location || ''}</span></div>
        </div>
      `
    }).join('')
  }

  // Gallery auto-scroll
  useEffect(() => {
    const slides = document.querySelectorAll('.gallerySlide')
    const dotsContainer = document.getElementById('galleryDots')
    const progressFill = document.getElementById('galleryProgressFill')
    const toggle = document.querySelector('.galleryToggle')
    
    if (!slides.length) return

    let currentIndex = 0
    let isPlayingRef = { current: true }
    let advanceTimer = null
    let progressTimer = null
    let progressStart = Date.now()
    let progressElapsed = 0
    const DURATION = 4500
    const CIRCUMFERENCE = 144.51
    const PROGRESS_TICK = 30

    function createDots() {
      if (!dotsContainer) return
      dotsContainer.innerHTML = Array.from(slides).map((_, i) => 
        `<button type="button" class="galleryDot${i === 0 ? ' active' : ''}" data-index="${i}" aria-label="Show slide ${i + 1}"></button>`
      ).join('')
      dotsContainer.querySelectorAll('.galleryDot').forEach(dot => {
        dot.addEventListener('click', () => {
          currentIndex = Number(dot.dataset.index)
          updateState()
          if (isPlayingRef.current) resetAdvance()
        })
      })
    }

    function updateState() {
      slides.forEach((s, i) => s.classList.toggle('gallerySlideActive', i === currentIndex))
      dotsContainer?.querySelectorAll('.galleryDot').forEach((d, i) => d.classList.toggle('active', i === currentIndex))
      progressElapsed = 0
      progressStart = Date.now()
      updateProgress()
    }

    function updateProgress() {
      if (!progressFill) return
      if (!isPlayingRef.current) return
      const total = progressElapsed + (Date.now() - progressStart)
      const progress = Math.min(total / DURATION, 1)
      progressFill.style.strokeDashoffset = CIRCUMFERENCE * (1 - progress)
    }

    function setIcon(playing) {
      const icon = document.querySelector('.galleryToggleIcon')
      if (!icon) return
      icon.innerHTML = playing
        ? '<rect x="4" y="4" width="4" height="16" rx="1"></rect><rect x="16" y="4" width="4" height="16" rx="1"></rect>'
        : '<path d="M8 5v14l11-7z" />'
    }

    function startProgress() {
      stopProgress()
      progressStart = Date.now()
      progressTimer = setInterval(() => {
        if (!isPlayingRef.current) { stopProgress(); return }
        updateProgress()
      }, PROGRESS_TICK)
    }

    function stopProgress() {
      if (progressTimer) { clearInterval(progressTimer); progressTimer = null }
    }

    function startAdvance() {
      stopAdvance()
      const remaining = Math.max(0, DURATION - progressElapsed)
      advanceTimer = setTimeout(() => {
        if (!isPlayingRef.current) return
        currentIndex = (currentIndex + 1) % slides.length
        updateState()
        startAdvance()
      }, remaining)
    }

    function stopAdvance() {
      if (advanceTimer) { clearTimeout(advanceTimer); advanceTimer = null }
    }

    function startAutoScroll() {
      stopAll()
      isPlayingRef.current = true
      setIcon(true)
      startProgress()
      startAdvance()
    }

    function stopAutoScroll() {
      if (isPlayingRef.current) {
        progressElapsed += Date.now() - progressStart
      }
      isPlayingRef.current = false
      setIcon(false)
      stopProgress()
      stopAdvance()
    }

    function stopAll() {
      stopProgress()
      stopAdvance()
    }

    function resetAdvance() {
      progressElapsed = 0
      progressStart = Date.now()
      stopAdvance()
      startAdvance()
    }

    createDots()
    updateState()
    startAutoScroll()

    if (toggle) {
      toggle.addEventListener('click', () => {
        if (isPlayingRef.current) {
          stopAutoScroll()
          toggle.setAttribute('aria-pressed', 'true')
          toggle.setAttribute('aria-label', 'Play slideshow')
        } else {
          startAutoScroll()
          toggle.setAttribute('aria-pressed', 'false')
          toggle.setAttribute('aria-label', 'Pause slideshow')
        }
      })
    }

    return () => { stopAll(); isPlayingRef.current = false }
  }, [])

  return (
    <main>
      <section id="nexiHome" aria-label="Hero">
        <div className="nexiContainer">
          <div className="nexiWrapper">
            <div className="nexiDescription">
              <ul>
                <li><h1>{heroContent.hero_title || 'Next Evolution Executives and Innovator\'s Network'}</h1></li>
                <li><h2>{heroContent.hero_subtitle || '- NEXI Network'}</h2></li>
                <li>
                  <p>{heroContent.hero_description || 'We, the members of the Next Evolution Executives and Innovators\' Network, bounded together at the center of common interests and principles, believing in the essence of integrity and excellence as potential industry leaders, promoting research and development for sustainable technological innovations, and establishing impacts to the Institution and the Organization, do hereby ordain and promulgate this constitution so that our vision and mission be realized to the full extent.'}</p>
                </li>
                <li><Link to="/about">More <span>&#8599;</span></Link></li>
              </ul>
            </div>
            <div className="nexiImages">
              <img src="/Assets/imgs/wip pic.png" alt="NEXI event highlight" loading="lazy" width="180" height="400" />
              <img src="/Assets/imgs/wip pic.png" alt="NEXI community gathering" loading="lazy" width="180" height="300" />
              <img src="/Assets/imgs/wip pic.png" alt="NEXI innovation showcase" loading="lazy" width="180" height="170" />
            </div>
          </div>
        </div>
      </section>

      <div id="scrollingText">
        <div className="scollingTextContainer">
          <div className="scrollingTextWrapper">
            <div id="announcementGif">
              <img src="/Assets/imgs/nexiAnnouncements.gif" alt="Announcements Banner" loading="lazy" width="1100" height="200" />
            </div>
          </div>
        </div>
      </div>

      <section id="announcements" aria-label="Announcements">
        <div className="announcementContainer">
          <div className="announcementHeader">
            <div>
              <p className="sectionLabel">Announcements</p>
              <h2>Stay informed with updates made for your student type</h2>
            </div>
          </div>
          <div className="announcementWrapper">
            <div className="cardsWrapper">
              {announcements.length > 0 ? (
                announcements.slice(0, 4).map((ann, i) => (
                  <div className="announcementCards" key={ann._id || i} data-visibility={ann.type?.toLowerCase()}>
                    <div className="announcementCardContent">
                      <span className="announcementCardType">{ann.type}</span>
                      <h3>{ann.title}</h3>
                      <p>{ann.details}</p>
                    </div>
                  </div>
                ))
              ) : (
                <>
                  <div className="announcementCards" data-visibility="general">
                    <div className="announcementCardContent">
                      <span className="announcementCardType">General</span>
                      <h3>No announcements yet</h3>
                      <p>Check back later for updates from NEXI Network.</p>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <section id="newsFeed" aria-label="Events">
        <div className="newsFeedContainer">
          <div className="newsFeedWrapper">
            <div className="newsFeedTitle">
              <h1>Events</h1>
              <Link to="/gallery">View more &gt;</Link>
            </div>
            <div className="eventsCardsGrid">
              <div className="featuredEvent">
                <div className="featuredEventMedia"></div>
                <div className="featuredEventDetails">
                  <div>
                    <p className="featuredEventLabel">Featured Event</p>
                    {apiEvents.length > 0 ? (
                      <>
                        <h2>{apiEvents[0].title}</h2>
                        <p>{apiEvents[0].details || 'No description available.'}</p>
                      </>
                    ) : (
                      <>
                        <h2>No events scheduled</h2>
                        <p>Check back later for upcoming events.</p>
                      </>
                    )}
                  </div>
                  <div className="featuredEventMeta">
                    {apiEvents.length > 0 && (
                      <>
                        <span className="featuredEventDate">{new Date(apiEvents[0].date).toLocaleDateString()}</span>
                        {apiEvents[0].time && <span className="featuredEventTime">{apiEvents[0].time}</span>}
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className="sideEvents">
                {apiEvents.slice(1, 5).map((evt, i) => (
                  <div className="eventCard" key={evt._id || i}>
                    <div className="eventCardMarker"></div>
                    <div className="eventCardInfo">
                      <h3>{evt.title}</h3>
                      <span>{new Date(evt.date).toLocaleDateString()}{evt.time ? ` • ${evt.time}` : ''}</span>
                    </div>
                  </div>
                ))}
                {apiEvents.length <= 1 && (
                  <>
                    <div className="eventCard"><div className="eventCardMarker"></div><div className="eventCardInfo"><h3>No upcoming events</h3><span>Check back later</span></div></div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="calendar" aria-label="Calendar">
        <div className="calendarContainer">
          <div className="calendarWrapper">
            <div className="mainCalendar">
              <div className="calendarEvents">
                <div className="calendarEventsTitle">
                  <h2>Events</h2>
                </div>
                <div className="calendarEventSelector">
                  <label htmlFor="eventViewSelect" className="srOnly">Event view</label>
                  <select name="eventsView" id="eventViewSelect" autoComplete="off" value={currentView} onChange={e => { setCurrentView(e.target.value); setSelectedDay(null) }}>
                    <option value="month">Month</option>
                    <option value="week">Week</option>
                    <option value="day">Day</option>
                  </select>
                </div>
                <div id="eventList" className="eventList" aria-live="polite" aria-atomic="true" ref={eventListRef}></div>
              </div>
              <div className="calendarDate">
                <div className="currentMonthYear">
                  <h2 id="monthYear" aria-live="polite" ref={monthYearRef}></h2>
                  <div className="calendarMonthNav">
                    <button id="prevMonth" aria-label="Previous month" onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))}>&#10094;</button>
                    <button id="nextMonth" aria-label="Next month" onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))}>&#10095;</button>
                  </div>
                </div>
                <div className="weekDays" role="row" aria-hidden="true">
                  <span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span><span>Su</span>
                </div>
                <div id="calendarDays" role="grid" aria-label="Calendar" ref={calendarDaysRef}></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="gallery" aria-label="Gallery">
        <div className="galleryContainer">
          <div className="galleryWrapper">
            <div className="galleryHead">
              <div className="galleryTitle">
                <p>Gallery</p>
                <h2>Featured moments from our programs</h2>
              </div>
              <Link className="galleryLink" to="/gallery">Open full gallery</Link>
            </div>
            <div className="galleryShowcase">
              <div className="gallerySlideArea">
                <div className="gallerySlides" id="gallerySlides">
                  <div className="gallerySlide gallerySlideActive"
                    style={{backgroundImage: "linear-gradient(180deg, rgba(30,34,170,0.22), rgba(0,0,0,0.32)), url('https://dummyimage.com/900x520/1e22aa/ffffff&text=Summit')"}}>
                    <div className="gallerySlideInfo"><h3>Discover top moments and connections</h3></div>
                  </div>
                  <div className="gallerySlide"
                    style={{backgroundImage: "linear-gradient(180deg, rgba(56,219,192,0.22), rgba(0,0,0,0.32)), url('https://dummyimage.com/900x520/3cdbc0/ffffff&text=Workshop')"}}>
                    <div className="gallerySlideInfo"><h3>See the conversations that shaped the year</h3></div>
                  </div>
                  <div className="gallerySlide"
                    style={{backgroundImage: "linear-gradient(180deg, rgba(104,91,199,0.22), rgba(0,0,0,0.32)), url('https://dummyimage.com/900x520/685bc7/ffffff&text=Networking')"}}>
                    <div className="gallerySlideInfo"><h3>Browse the gallery for every highlight</h3></div>
                  </div>
                </div>
                <div className="galleryFooter">
                  <div className="galleryDots" id="galleryDots"></div>
                </div>
              </div>
              <button className="galleryToggle" type="button" aria-label="Pause slideshow" aria-pressed="false">
                <svg className="galleryProgressRing" viewBox="0 0 54 54" fill="none" aria-hidden="true">
                  <circle cx="27" cy="27" r="23" className="galleryProgressBackground"></circle>
                  <circle cx="27" cy="27" r="23" className="galleryProgressFill" id="galleryProgressFill"></circle>
                </svg>
                <svg className="galleryToggleIcon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <rect x="4" y="4" width="4" height="16" rx="1"></rect>
                  <rect x="16" y="4" width="4" height="16" rx="1"></rect>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

export default Home
