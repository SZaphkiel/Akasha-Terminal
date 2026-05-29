import { useState, useCallback } from 'react'

const FALLBACK_IMG = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22300%22 viewBox=%220 0 400 300%22%3E%3Crect fill=%22%23e0e0e0%22 width=%22400%22 height=%22300%22/%3E%3Ctext fill=%22%23999%22 font-family=%22sans-serif%22 font-size=%2218%22 x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dy=%22.3em%22%3EImage unavailable%3C/text%3E%3C/svg%3E'

const eventData = {
  1: { title: "Trailblazers Event", desc: "Trailblazers event description.", folder: "01_trailblazer" },
  2: { title: "Event 2", desc: "Description for Event 2", folder: "02_first_day_high" },
  3: { title: "Event 3", desc: "Description for Event 3", folder: "03_A.Y.2024-2025_graduation" },
  4: { title: "Event 4", desc: "Description for Event 4", folder: "04_2025_general_assembly" },
  5: { title: "Event 5", desc: "Description for Event 5", folder: "05_lakan_lakambini" },
  6: { title: "Event 6", desc: "Description for Event 6", folder: "06_talent_search" },
  7: { title: "Event 7", desc: "Description for Event 7", folder: "07_nexus_cup" },
  8: { title: "Event 8", desc: "Description for Event 8", folder: "08_paskong_paslit" },
  9: { title: "Event 9", desc: "Description for Event 9", folder: "09_innoventure" },
  10: { title: "Event 10", desc: "Description for Event 10", folder: "10_hack_fleur" }
}

function Gallery() {
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [mainImage, setMainImage] = useState('')
  const [brokenThumbs, setBrokenThumbs] = useState(new Set())
  const [brokenDetails, setBrokenDetails] = useState(new Set())

  const letters = 'abcdefghijklmnopqrst'.split('')

  const showEvent = (num) => {
    const data = eventData[num]
    if (!data) return
    setSelectedEvent(data)
    setMainImage('')
  }

  const changeImage = (src) => {
    setMainImage(src)
  }

  const handleThumbError = useCallback((num) => {
    setBrokenThumbs(prev => new Set(prev).add(num))
  }, [])

  const handleDetailError = useCallback((letter) => {
    setBrokenDetails(prev => new Set(prev).add(letter))
  }, [])

  const handleMainImageError = useCallback(() => {
    setMainImage(FALLBACK_IMG)
  }, [])

  return (
    <main>
      <section className="about">
        <div className="aboutPage">
          <div className="container">
            <div className="aboutWrapper">
              <div className="aboutContent">
                <h1>Event Gallery</h1>
                <h5>Forging the Core of Excellence and Innovation</h5>
                <p>
                  <span id="integrity">Integrity</span>
                  <span id="bulletOne">•</span>
                  <span id="innovation">Innovation</span>
                  <span id="bulletTwo">•</span>
                  <span id="impact">Impact</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="gallerySection" style={{ padding: '40px', textAlign: 'center' }}>
        <h2>A.Y. 2024-2025</h2>
        <div className="galleryGrid" aria-label="Event gallery grid">
          {Array.from({ length: 10 }, (_, i) => {
            const num = i + 1
            return (
              <img
                key={num}
                src={brokenThumbs.has(num) ? FALLBACK_IMG : `/Assets/imgs/gallery/event${String(num).padStart(2, '0')}.png`}
                alt={`Event ${num}`}
                className="galleryThumb"
                tabIndex={0}
                loading="lazy"
                onClick={() => showEvent(num)}
                onError={() => handleThumbError(num)}
                onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showEvent(num) } }}
              />
            )
          })}
        </div>

        <div className="galleryDetail" aria-label="Event details">
          <h3 id="eventTitle">{selectedEvent ? selectedEvent.title : '*event name*'}</h3>
          <div className="galleryDetailBody">
            <div className="galleryDetailMain">
              <img id="mainImage" src={mainImage || FALLBACK_IMG} alt="Selected event image" tabIndex={0} onError={handleMainImageError} />
              <p>{selectedEvent ? '' : '*click an event thumbnail above*'}</p>
            </div>
            <div className="galleryDetailThumbs" id="thumbnailContainer">
              {selectedEvent && (
                <div className="thumbGrid">
                  {letters.map(letter => (
                    <img
                      key={letter}
                      src={brokenDetails.has(letter) ? FALLBACK_IMG : `/Assets/imgs/gallery/${selectedEvent.folder}/${letter}.jpg`}
                      alt={`Thumbnail ${letter.toUpperCase()}`}
                      tabIndex={0}
                      className="thumbItem"
                      onError={() => handleDetailError(letter)}
                      onClick={() => changeImage(`/Assets/imgs/gallery/${selectedEvent.folder}/${letter}.jpg`)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
          <p id="eventDesc">{selectedEvent ? selectedEvent.desc : '*event description & details*'}</p>
        </div>
      </section>
    </main>
  )
}

export default Gallery