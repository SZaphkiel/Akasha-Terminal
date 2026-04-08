const monthYear = document.getElementById("monthYear")
const calendarDays = document.getElementById("calendarDays")
const eventList = document.getElementById("eventList")

let currentDate = new Date()

const events = {
    "2026-4-25": [
        {
            title: "Holiday: Network Unity Day",
            subtitle: "All day",
            details: "A special holiday celebrating members, connection, and innovation across the network.",
            location: "Worldwide"
        }
    ],
    "2026-5-01": [
        {
            title: "Holiday: Innovation Day",
            subtitle: "All day",
            details: "Celebrate new ideas, collaboration, and future-forward thinking.",
            location: "Global"
        }
    ]
}

function renderCalendar(){
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()

    const firstDay = new Date(year, month, 1).getDay()
    const lastDate = new Date(year, month + 1, 0).getDate()

    const monthNames = [
        "January","February","March","April","May","June",
        "July","August","September","October","November","December"
    ]

    monthYear.textContent = `${monthNames[month]} ${year}`

    calendarDays.innerHTML = ""

    for(let i = 0; i < firstDay; i++){
        calendarDays.innerHTML += `<div></div>`
    }

    for(let day = 1; day <= lastDate; day++){
        const dateKey = `${year}-${month+1}-${day}`
        const eventDot = events[dateKey] ? `<div class="event-dot"></div>` : ""

        calendarDays.innerHTML += `
            <div class="day">
                ${day}
                ${eventDot}
            </div>
        `
    }

    renderEvents(year, month)
}

function renderEvents(year, month){
    const monthPrefix = `${year}-${month+1}-`
    const eventKeys = Object.keys(events)
        .filter(key => key.startsWith(monthPrefix))
        .sort((a, b) => new Date(a) - new Date(b))

    if(!eventKeys.length){
        eventList.innerHTML = `<div class="noEvents">No events scheduled for this month.</div>`
        return
    }

    eventList.innerHTML = eventKeys.map(key => {
        const day = key.split("-")[2]
        return events[key].map(event => `
            <div class="eventItem">
                <div class="eventDate">${day}</div>
                <div class="eventInfo">
                    <h3>${event.title}</h3>
                    <p>${event.details}</p>
                </div>
                <div class="eventTime">
                    <span>${event.subtitle}</span>
                    <span>${event.location}</span>
                </div>
            </div>
        `).join("")
    }).join("")
}

renderCalendar()

document.getElementById("prevMonth").onclick = ()=>{
    currentDate.setMonth(currentDate.getMonth()-1)
    renderCalendar()
}

document.getElementById("nextMonth").onclick = ()=>{
    currentDate.setMonth(currentDate.getMonth()+1)
    renderCalendar()
}
const menuToggle = document.getElementById("menuToggle")
const headerWrapper = document.querySelector(".headerWrapper")
const headerLinks = document.querySelectorAll(".headerList a")

if(menuToggle && headerWrapper){
    menuToggle.addEventListener("click", () => {
        headerWrapper.classList.toggle("menu-open")
    })
}

headerLinks.forEach(link => {
    link.addEventListener("click", () => {
        headerWrapper.classList.remove("menu-open")
    })
})