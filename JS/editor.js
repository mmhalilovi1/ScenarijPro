let div = document.getElementById("editor");
let editor = EditorTeksta(div);
let userId = null;
let scenarioId = null;
let locked = false;
let lockedLineId = 1;

function getScenarioIdFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    return id ? parseInt(id, 10) : null;
}

function prikaziBrojRijeci() {
    let rijeci = editor.dajBrojRijeci();
    let divPoruke = document.getElementById("poruke");
    divPoruke.style.display = "block";
    divPoruke.textContent = "Ukupno riječi: " + rijeci.ukupno + ", Boldiranih: " + rijeci.boldiranih +
        ", Italic: " + rijeci.italic;
}

function prikaziUloge() {
    let uloge = editor.dajUloge();
    let divPoruke = document.getElementById("poruke");
    divPoruke.style.display = "block";
    divPoruke.textContent = "Uloge: ";
    for(let i = 0; i < uloge.length; i++){
        if(i === uloge.length - 1){ 
            divPoruke.textContent += uloge[i];
            break;
        }
        divPoruke.textContent += uloge[i] + ", ";
    }
}

function prikaziPogresneUloge() {
    let pogresneUloge = editor.pogresnaUloga();
    let divPoruke = document.getElementById("poruke");
    divPoruke.style.display = "block";
    divPoruke.textContent = "Potencijalne pogrešne uloge: ";
    for(let i = 0; i < pogresneUloge.length; i++){
        if(i === pogresneUloge.length - 1){ 
            divPoruke.textContent += pogresneUloge[i];
            break;
        }
        divPoruke.textContent += pogresneUloge[i] + ", ";
    }
}

function prikaziBrojLinijaUloge() {
    let uloga = prompt("Unesite ulogu");
    let divPoruke = document.getElementById("poruke");
    divPoruke.style.display = "block";
    if(uloga === null || uloga.trim() === ""){
        divPoruke.textContent = "Niste unijeli ulogu!";
        return false;
    }

    let uloge = editor.dajUloge();
    if(!uloge.includes(uloga)){ 
        divPoruke.textContent = "Unijeli ste nepostojeću ulogu!";
        return false;
    }

    divPoruke.textContent = "Broj linija teksta koje uloga " + uloga + " treba da izgovori je " 
        + editor.brojLinijaTeksta(uloga);
}

function prikaziScenarijUloge() {
    let uloga = prompt("Unesite ulogu");
    let divPoruke = document.getElementById("poruke");
    divPoruke.style.display = "block";
    if(uloga === null || uloga.trim() === ""){
        divPoruke.textContent = "Niste unijeli ulogu!";
        return false;
    }

    let uloge = editor.dajUloge();
    if(!uloge.includes(uloga)){ 
        divPoruke.textContent = "Unijeli ste nepostojeću ulogu!";
        return false;
    }

    divPoruke.textContent = "";
    let nizObjekata = editor.scenarijUloge(uloga);

    for(let objekat of nizObjekata) {
        let container = document.createElement("div");

        for(let k in objekat) {
            let vrijednost = objekat[k];

            if (typeof vrijednost === "object" && vrijednost !== null) {
                let noviContainer = document.createElement("div");

                let naziv = document.createElement("strong");
                naziv.textContent = k;  
                noviContainer.appendChild(naziv);

                for(let kljuc in vrijednost) {
                    let vr = vrijednost[kljuc];
                    let paragraf = document.createElement("p");
                    paragraf.textContent = `${kljuc}: ${vr}`;
                    noviContainer.appendChild(paragraf);
                }

                container.appendChild(noviContainer);
            } else {
                let p = document.createElement("p");
                p.textContent = `${k}: ${vrijednost}`;
                container.appendChild(p);
            }
        }

        divPoruke.appendChild(container);
    }
}

function prikaziGrupisaneUloge() {
    let divPoruke = document.getElementById("poruke");
    divPoruke.style.display = "block";
    divPoruke.textContent = "";
    let nizObjekata = editor.grupisiUloge();

    for(let objekat of nizObjekata) {
        let container = document.createElement("div");

        for(let k in objekat) {
            let vrijednost = objekat[k];

            if(typeof vrijednost === "array" && vrijednost !== null) {
                let paragraf = document.createElement("p");

                for(let i = 0; i < vrijednost.length; i++){
                    if(i === vrijednost.length - 1) {
                        paragraf.textContent += vrijednost[i];
                        break;
                    }
                    paragraf.textContent += vrijednost[i] + ", ";
                }

                container.appendChild(paragraf);
            } else {
                let p = document.createElement("p");
                p.textContent = `${k}: ${vrijednost}`;
                container.appendChild(p);
            }
        }

        divPoruke.appendChild(container);
    }
}

document.getElementById("broj-rijeci").onclick = prikaziBrojRijeci;
document.getElementById("daj-uloge").onclick = prikaziUloge;
document.getElementById("daj-pogresne-uloge").onclick = prikaziPogresneUloge;
document.getElementById("broj-linija-uloge").onclick = prikaziBrojLinijaUloge;
document.getElementById("scenarij-uloge").onclick = prikaziScenarijUloge;
document.getElementById("grupisi-uloge").onclick = prikaziGrupisaneUloge;

document.getElementById("format-bold").onclick = () => editor.formatirajTekst("bold");
document.getElementById("format-italic").onclick = () => editor.formatirajTekst("italic");
document.getElementById("format-underline").onclick = () => editor.formatirajTekst("underline");

// povezivanje editora i modula PoziviAjaxFetch
window.onload = function () {
    scenarioId = getScenarioIdFromUrl();
    if (!scenarioId) {
        window.location.href = "/HTML/projects.html";
        return;
    }

    PoziviAjaxFetch.getAuthUser(function (status, authData) {
        if (status !== 200 || !authData || !authData.id) {
            window.location.href = "/HTML/login.html";
            return;
        }
        userId = authData.id;

        PoziviAjaxFetch.getScenario(scenarioId, (status, data) => {

            if (status !== 200) {
                let poruke = document.getElementById("poruke");
                poruke.style.display = "block";
                poruke.textContent = data?.message || "Greška pri učitavanju scenarija.";
                return;
            }

            const titleEl = document.getElementById("scenario-title");
            if (titleEl && data.title) {
                titleEl.textContent = data.title;
            }

            if (!data || !Array.isArray(data.content)) {
                console.warn("Scenario nema content.");
                return;
            }

            if (data.content.length > 0) {
                lockedLineId = data.content[0].lineId;
            }

            editor.ucitajTekst(
                data.content.map(l => l.text).join("\n")
            );
        });
    });
};

document.querySelector(".dugme-spasi").onclick = function () {
    if (!scenarioId || userId == null) return;
    let poruke = document.getElementById("poruke");
    poruke.style.display = "block";

    if (!locked) {
        poruke.textContent = "Prvo morate zaključati liniju.";
        return;
    }

    const tekst = editor.dajTekst();
    const linije = tekst.split("\n");

    PoziviAjaxFetch.updateLine(
        scenarioId,
        lockedLineId,
        userId,
        linije,
        (status, data) => {
            if (status === 200) {
                poruke.textContent = "Scenarij uspješno sačuvan.";
            } else {
                poruke.textContent = data?.message || "Greška pri snimanju.";
            }
        }
    );
};

document.getElementById("lock-line").onclick = function () {
    if (!scenarioId || userId == null) return;
    PoziviAjaxFetch.lockLine(scenarioId, lockedLineId, userId, (status, data) => {
        let poruke = document.getElementById("poruke");
        poruke.style.display = "block";

        if (status === 200) {
            locked = true;
            poruke.textContent = "Linija zaključana.";
        } else {
            poruke.textContent = data?.message || "Greška pri zaključavanju.";
        }
    });
};

document.getElementById("unlock-line").onclick = function () {
    if (!scenarioId || userId == null) return;
    PoziviAjaxFetch.unlockLine(scenarioId, lockedLineId, userId, (status, data) => {
        let poruke = document.getElementById("poruke");
        poruke.style.display = "block";

        if (status === 200) {
            locked = false;
            poruke.textContent = "Linija otključana.";
        } else {
            poruke.textContent = data?.message || "Greška pri otključavanju.";
        }
    });
};