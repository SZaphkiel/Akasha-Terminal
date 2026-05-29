import { useState, useEffect } from 'react'
import { Link } from 'react-router'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faEnvelope } from '@fortawesome/free-solid-svg-icons'

function About() {
  const [content, setContent] = useState({
    about_heading: 'About Us',
    about_subheading: 'Forging the Core of Excellence and Innovation',
    mission_text: '',
    vision_text: '',
  })

  const team = [
    { name: "Name", role: "Adviser", img: "/Assets/imgs/member1.jpg", alt: "NEXI Adviser" },
    { name: "Name", role: "Chief Executive Officer", img: "/Assets/imgs/member2.jpg", alt: "Chief Executive Officer" },
    { name: "Name", role: "Chief Innovations Officer", img: "/Assets/imgs/member3.jpg", alt: "Chief Innovations Officer" },
    { name: "Name", role: "Chief Communications Officer", img: "/Assets/imgs/wip pic.png", alt: "Chief Communications Officer" },
    { name: "Name", role: "Chief Administrative Officer", img: "/Assets/imgs/member5.jpg", alt: "Chief Administrative Officer" },
    { name: "Name", role: "Chief Financial Officer", img: "/Assets/imgs/does he know.jpg", alt: "Chief Financial Officer" },
    { name: "Name", role: "Chief Marketing Officer", img: "/Assets/imgs/member7.jpg", alt: "Chief Marketing Officer" },
    { name: "Name", role: "Chief Human Resource Officer", img: "/Assets/imgs/member8.jpg", alt: "Chief Human Resource Officer" },
    { name: "Name", role: "Chief Logistics Officer", img: "/Assets/imgs/member9.jpg", alt: "Chief Logistics Officer" },
  ]

  useEffect(() => {
    fetch('/api/content/bulk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ keys: ['about_heading', 'about_subheading', 'mission_text', 'vision_text'] })
    })
    .then(r => r.json())
    .then(data => {
      if (data && typeof data === 'object') {
        setContent(prev => ({ ...prev, ...data }))
      }
    })
    .catch(() => {})
  }, [])

  return (
    <main>
      <section className="about">
        <div className="aboutPage">
          <div className="container">
            <div className="aboutWrapper">
              <div className="aboutContent">
                <h1>{content.about_heading || 'About Us'}</h1>
                <h5>{content.about_subheading || 'Forging the Core of Excellence and Innovation'}</h5>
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

      <section className="cards">
        <div className="card">
          <h2>Our Mission</h2>
          <div className="cardContent">
            {content.mission_text ? (
              content.mission_text.split('\n').map((line, i) => <p key={i}>{line}</p>)
            ) : (
              <>
                <p>a. To nurture a dynamic network of future tech industry leaders and innovators committed to excellence and integrity.</p>
                <p>b. To promote a research-driven mindset that leads to sustainable and impactful technological advancements.</p>
                <p>c. To serve as a catalyst for institutional and societal development through responsible innovation and collaboration.</p>
              </>
            )}
          </div>
        </div>
        <div className="card">
          <h2>Our Vision</h2>
          <div className="cardContent">
            {content.vision_text ? (
              <p id="visionText">{content.vision_text}</p>
            ) : (
              <p id="visionText">
                The organization aims to be at the forefront of innovation and excellence. The Next
                Evolution Executives and Innovators Network will become a nationally acknowledged
                organization that will foster young innovators and future industry leaders.
              </p>
            )}
          </div>
        </div>
      </section>

      <section id="teamSection">
        <div className="teamContainer">
          <h3 className="teamTitle">Meet the Executive Board</h3>
          <div className="teamGrid">
            {team.map((member, i) => (
              <div className="teamCard" key={i}>
                <div className="imageWrapper">
                  <img src={member.img} alt={member.alt} loading="lazy" width="170" height="160" />
                </div>
                <div className="cardInfo">
                  <div className="infoTop">
                    <div className="infoTopText">
                      <h3>{member.name}</h3>
                      <p>{member.role}</p>
                    </div>
                    <a href="mailto:email@example.com" className="emailIcon">
                      <FontAwesomeIcon icon={faEnvelope} />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}

export default About
