const monthYear = document.getElementById("monthYear")
const calendarDays = document.getElementById("calendarDays")

let currentDate = new Date()

// Example events
const events = {
    "2026-3-8": true,
    // "2026-3-15": true,
    // "2026-3-22": true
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

        let eventDot = events[dateKey] ? `<div class="event-dot"></div>` : ""

        calendarDays.innerHTML += `
            <div class="day">
                ${day}
                ${eventDot}
            </div>
        `
    }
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