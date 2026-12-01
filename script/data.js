// =====================================================================
//  NEXI Network bulletin board content
//  This is the ONE file officers edit to post announcements, events and
//  gallery albums. Every page reads from here.
//
//  Dates use "YYYY-MM-DD". Items marked SAMPLE are placeholders: replace them.
// =====================================================================

window.NEXI_DATA = {
    // ---------------- Announcements (the bulletin board) ----------------
    // category: "general" | "school" | "it" (IT-exclusive, members only) | "event"
    // pinned: true keeps the post at the top of the board.
    announcements: [
        {
            id: "welcome-board",
            title: "Welcome to the NEXI bulletin board",
            category: "general",
            date: "2026-12-01",
            pinned: true,
            author: "NEXI Officers",
            summary: "Announcements, events and photos from the IT club now live in one place.",
            body: "This board is where the officers post everything you need to know: club updates, school advisories, IT-exclusive opportunities, and upcoming events.\n\nGuests can read general and school posts. Sign in with your student number to unlock IT-exclusive posts."
        },
        {
            id: "campus-update",
            title: "Campus-wide update",
            category: "general",
            date: "2026-11-28",
            author: "NEXI Officers",
            summary: "All students can view the latest campus announcements, schedule changes, and safety reminders.",
            body: "All students can view the latest campus announcements, schedule changes, and safety reminders. (SAMPLE: replace with the real update.)"
        },
        {
            id: "academic-advisory",
            title: "Academic advisory",
            category: "school",
            date: "2026-11-25",
            author: "Office of the Dean",
            summary: "Important school news, academic deadlines, and program announcements for your cohort.",
            body: "Important school news, academic deadlines, and program announcements for your cohort. (SAMPLE: replace with the real advisory.)"
        },
        {
            id: "student-services",
            title: "Student services update",
            category: "school",
            date: "2026-11-20",
            author: "Student Affairs",
            summary: "Information on student support services, campus facilities, and school-wide activities.",
            body: "Information on student support services, campus facilities, and school-wide activities. (SAMPLE: replace with the real update.)"
        },
        {
            id: "it-highlights",
            title: "IT department highlights",
            category: "it",
            date: "2026-11-30",
            pinned: true,
            author: "Chief Innovations Officer",
            summary: "Tools, competitions, and lab updates curated especially for IT students.",
            body: "Tools, competitions, and lab updates curated especially for IT students. (SAMPLE: replace with the real highlights.)"
        },
        {
            id: "paskong-paslit-call",
            title: "Paskong Paslit volunteers needed",
            category: "event",
            date: "2026-11-27",
            author: "Chief Logistics Officer",
            summary: "Help us run this year's Christmas outreach for children. Sign up with any officer.",
            body: "Help us run this year's Christmas outreach for children. Sign up with any officer. (SAMPLE: confirm the details.)"
        }
    ],

    // ---------------- Events (calendar + upcoming list) ----------------
    // time: free text shown to readers ("All day", "9:00 AM – 10:00 AM").
    // start/end: optional 24h "HH:MM", used for "Add to calendar".
    events: [
        {
            title: "Valor Day",
            date: "2026-04-09",
            time: "All day",
            location: "Local",
            details: "A national observance in the Philippines that commemorates the fall of Bataan and the Battle of Corregidor against Japanese troops during World War II."
        },
        {
            title: "Holiday: Innovation Day",
            date: "2026-05-01",
            time: "All day",
            location: "Global",
            details: "Celebrate new ideas, collaboration, and future-forward thinking."
        },
        {
            title: "Board Meeting",
            date: "2026-12-08",
            time: "9:00 AM – 10:00 AM",
            start: "09:00",
            end: "10:00",
            location: "IT Building",
            details: "Monthly meeting of the executive board. (SAMPLE)"
        },
        {
            title: "Strategy Workshop",
            date: "2026-12-10",
            time: "11:00 AM – 1:00 PM",
            start: "11:00",
            end: "13:00",
            location: "Computer Lab 2",
            details: "Planning session for next semester's programs. (SAMPLE)"
        },
        {
            title: "Paskong Paslit",
            date: "2026-12-18",
            time: "1:00 PM – 5:00 PM",
            start: "13:00",
            end: "17:00",
            location: "Covered Court",
            featured: true,
            details: "Our annual Christmas outreach for children. Volunteers, please arrive by 12:30 PM. (SAMPLE)"
        },
        {
            title: "General Assembly",
            date: "2027-01-12",
            time: "2:00 PM – 4:00 PM",
            start: "14:00",
            end: "16:00",
            location: "Auditorium",
            details: "Kick-off of the second semester for all members. (SAMPLE)"
        }
    ],

    // ---------------- Gallery albums ----------------
    // Put photos in Assets/imgs/gallery/<folder>/ and list file names in photos.
    // The first photo is the album cover.
    gallery: [
        { folder: "01_trailblazer", title: "Trailblazer", description: "Trailblazer event highlights.", photos: [] },
        { folder: "02_first_day_high", title: "First Day High", description: "Welcoming students on the first day of the school year.", photos: [] },
        { folder: "03_A.Y.2024-2025_graduation", title: "A.Y. 2024–2025 Graduation", description: "Celebrating the graduates of academic year 2024–2025.", photos: [] },
        { folder: "04_2025_general_assembly", title: "2025 General Assembly", description: "The organization's 2025 general assembly.", photos: [] },
        { folder: "05_lakan_lakambini", title: "Lakan & Lakambini", description: "Lakan & Lakambini pageant highlights.", photos: [] },
        { folder: "06_talent_search", title: "Talent Search", description: "Showcasing the talents of our members.", photos: [] },
        { folder: "07_nexus_cup", title: "Nexus Cup", description: "Highlights from the Nexus Cup.", photos: [] },
        { folder: "08_paskong_paslit", title: "Paskong Paslit", description: "Our Christmas outreach for children.", photos: [] },
        { folder: "09_innoventure", title: "Innoventure", description: "Innovation and entrepreneurship showcase.", photos: [] },
        { folder: "10_hack_fleur", title: "Hack Fleur", description: "Hack Fleur hackathon highlights.", photos: [] }
    ],

    // ---------------- Executive board (About page) ----------------
    // photo: file name inside Assets/imgs/ (a tall portrait works best).
    // Missing photos fall back to a placeholder automatically.
    officers: [
        {
            id: "adviser",
            position: "Adviser",
            short: "Adviser",
            name: "Member Name",
            photo: "member1.jpg",
            email: "email@example.com",
            bio: "Short bio of the adviser: department, field of expertise, and how they guide the club.",
            quote: "Chosen quote of the adviser goes here."
        },
        {
            id: "ceo",
            position: "Chief Executive Officer",
            short: "CEO",
            name: "Member Name",
            photo: "member2.jpg",
            email: "email@example.com",
            bio: "Short bio of the member: course, year level, and what they lead in the club.",
            quote: "Chosen quote of the member goes here."
        },
        {
            id: "cio",
            position: "Chief Innovations Officer",
            short: "CIO",
            name: "Member Name",
            photo: "member3.jpg",
            email: "email@example.com",
            bio: "Short bio of the member: course, year level, and what they lead in the club.",
            quote: "Chosen quote of the member goes here."
        },
        {
            id: "cco",
            position: "Chief Communications Officer",
            short: "CCO",
            name: "Member Name",
            photo: "member4.jpg",
            email: "email@example.com",
            bio: "Short bio of the member: course, year level, and what they lead in the club.",
            quote: "Chosen quote of the member goes here."
        },
        {
            id: "cao",
            position: "Chief Administrative Officer",
            short: "CAO",
            name: "Member Name",
            photo: "member5.jpg",
            email: "email@example.com",
            bio: "Short bio of the member: course, year level, and what they lead in the club.",
            quote: "Chosen quote of the member goes here."
        },
        {
            id: "cfo",
            position: "Chief Financial Officer",
            short: "CFO",
            name: "Member Name",
            photo: "does he know.jpg",
            email: "email@example.com",
            bio: "Short bio of the member: course, year level, and what they lead in the club.",
            quote: "Chosen quote of the member goes here."
        },
        {
            id: "cmo",
            position: "Chief Marketing Officer",
            short: "CMO",
            name: "Member Name",
            photo: "member7.jpg",
            email: "email@example.com",
            bio: "Short bio of the member: course, year level, and what they lead in the club.",
            quote: "Chosen quote of the member goes here."
        },
        {
            id: "chro",
            position: "Chief Human Resource Officer",
            short: "CHRO",
            name: "Member Name",
            photo: "member8.jpg",
            email: "email@example.com",
            bio: "Short bio of the member: course, year level, and what they lead in the club.",
            quote: "Chosen quote of the member goes here."
        },
        {
            id: "clo",
            position: "Chief Logistics Officer",
            short: "CLO",
            name: "Member Name",
            photo: "member9.jpg",
            email: "email@example.com",
            bio: "Short bio of the member: course, year level, and what they lead in the club.",
            quote: "Chosen quote of the member goes here."
        }
    ],

    contact: {
        email: "nexinetwork@outlook.com",
        phone: "0909 999 9999",
        facebook: "https://www.facebook.com/",
        address: "4000 Lopez Jaena St, San Pablo City, Laguna",
        map: "https://maps.app.goo.gl/SzcF7a7cjjSJKN1Z6"
    }
}
