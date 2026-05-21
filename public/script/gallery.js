const eventData = {
    1: { title: "Trailblazers Event", desc: "Trailblazers event description.", folder: "01_trailblazer" },
    2: { title: "First Day High", desc: "First day of the school year.", folder: "02_first_day_high" },
    3: { title: "A.Y. 2024-2025 Graduation", desc: "Graduation ceremony.", folder: "03_A.Y.2024-2025_graduation" },
    4: { title: "General Assembly", desc: "2025 General Assembly.", folder: "04_2025_general_assembly" },
    5: { title: "Lakan Lakambini", desc: "Lakan Lakambini pageant", folder: "05_lakan_lakambini" },
    6: { title: "Talent Search", desc: "Talent search competition.", folder: "06_talent_search" },
    7: { title: "Nexus Cup", desc: "Nexus Cup sports", folder: "07_nexus_cup" },
    8: { title: "Paskong Paslit", desc: "Paskong Paslit Christmas", folder: "08_paskong_paslit" },
    9: { title: "Innoventure", desc: "Innoventure innovation", folder: "09_innoventure" },
    10: { title: "Hack Fleur", desc: "Hack Fleur hackathon", folder: "10_hack_fleur" },
    11: { title: "Sportfest 2026", desc: "Representing: The Purple Pythons", folder: "11_sportfest" }
};

const letters = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l", "m", "n", "o", "p", "q", "r", "s", "t"];

function showEvent(num) {
    const event = eventData[num];
    if (!event) return;

    document.getElementById("eventTitle").textContent = event.title;
    document.getElementById("eventDesc").textContent = event.desc;

    let html = "<table border='1' width='100%'><tr>";

    letters.forEach((letter, index) => {
        const src = `../Assets/imgs/gallery/${event.folder}/${letter}.jpg`;
        const placeholder = `https://dummyimage.com/200x150/ccc/000&text=${letter}`;
        html += `<td><img src="${src}" class="gallery-thumb" data-src="${src}" alt="Photo ${letter}" onerror="this.src='${placeholder}'"></td>`;
        if ((index + 1) % 4 === 0 && index < letters.length - 1) {
            html += "</tr><tr>";
        }
    });

    html += "</tr></table>";
    document.getElementById("thumbnailContainer").innerHTML = html;
    document.getElementById("mainImage").src = "";

    document.querySelectorAll(".gallery-thumb").forEach(thumb => {
        thumb.addEventListener("click", () => {
            document.getElementById("mainImage").src = thumb.dataset.src;
        });
    });
}

document.querySelectorAll(".eventThumbnail").forEach(thumb => {
    thumb.addEventListener("click", () => {
        showEvent(Number(thumb.dataset.event));
    });
});