document.addEventListener("DOMContentLoaded", function () {

    const btnNovi = document.getElementById("btn-novi-projekat");
    const grid = document.getElementById("grid-scenariji");
    const karticaDodaj = document.getElementById("kartica-dodaj");
    const pretragaInput = document.getElementById("pretraga-input");
    const btnPretraga = document.getElementById("btn-pretraga");
    const btnSvi = document.getElementById("btn-svi");
    const naslovLista = document.getElementById("naslov-lista");
    let sviScenariji = [];

    PoziviAjaxFetch.getAuthUser(function (status, data) {
        if (status !== 200) {
            window.location.href = "/HTML/login.html";
            return;
        }
        const imeEl = document.getElementById("profil-ime");
        const inicijalEl = document.getElementById("profil-inicijal");
        if (imeEl && data && data.displayName) {
            imeEl.textContent = data.displayName;
        }
        if (inicijalEl && data && (data.displayName || data.username)) {
            const n = (data.displayName || data.username || "?").trim();
            inicijalEl.textContent = n.charAt(0).toUpperCase();
        }
    });

    const linkOdjava = document.getElementById("link-odjava");
    if (linkOdjava) {
        linkOdjava.addEventListener("click", function (e) {
            e.preventDefault();
            PoziviAjaxFetch.logout(function () {
                window.location.href = "/HTML/login.html";
            });
        });
    }

    function kreirajNoviScenarij() {
        const title = prompt("Unesite naziv novog scenarija:");

        if (!title || title.trim() === "") {
            alert("Naziv scenarija je obavezan.");
            return;
        }

        PoziviAjaxFetch.postScenario(title.trim(), (status, data) => {

            if (status === 201 || status === 200) {
                alert("Scenarij uspješno kreiran!");
                window.location.href = "/HTML/writing.html?id=" + data.id;
            } else {
                alert(data?.message || "Greška pri kreiranju scenarija.");
            }
        });
    }

    if (btnNovi) {
        btnNovi.onclick = kreirajNoviScenarij;
    }

    if (karticaDodaj) {
        karticaDodaj.onclick = kreirajNoviScenarij;
        karticaDodaj.style.cursor = "pointer";
    }

    function ukloniKarticeScenarija() {
        const kartice = grid.querySelectorAll(".kartica-scenarij");
        kartice.forEach(function (k) { k.remove(); });
    }

    function renderScenariji(lista) {
        if (!grid || !Array.isArray(lista)) return;
        ukloniKarticeScenarija();
        const fragment = document.createDocumentFragment();
        lista.forEach(function (s) {
            const kartica = document.createElement("a");
            kartica.href = "/HTML/writing.html?id=" + s.id;
            kartica.className = "kartica-scenarij";
            kartica.style.textDecoration = "none";
            kartica.style.color = "inherit";
            kartica.style.display = "block";

            const naslov = document.createElement("span");
            naslov.className = "kartica-naslov";
            naslov.textContent = (s.title || "Bez naslova").toUpperCase();

            const opis = document.createElement("p");
            opis.className = "kartica-opis";
            opis.textContent = "Scenarij";

            kartica.appendChild(naslov);
            kartica.appendChild(opis);
            fragment.appendChild(kartica);
        });

        grid.insertBefore(fragment, karticaDodaj);
    }

    function pretrazi() {
        const q = (pretragaInput && pretragaInput.value) ? pretragaInput.value.trim().toLowerCase() : "";
        if (!q) {
            renderScenariji(sviScenariji);
            if (naslovLista) naslovLista.textContent = "Svi scenariji";
            if (btnSvi) btnSvi.style.display = "none";
            return;
        }
        const filtrirano = sviScenariji.filter(function (s) {
            return (s.title || "").toLowerCase().indexOf(q) !== -1;
        });
        renderScenariji(filtrirano);
        if (naslovLista) naslovLista.textContent = "Rezultati pretrage";
        if (btnSvi) btnSvi.style.display = "inline-block";
    }

    if (btnPretraga) {
        btnPretraga.addEventListener("click", pretrazi);
    }
    if (pretragaInput) {
        pretragaInput.addEventListener("keypress", function (e) {
            if (e.key === "Enter") {
                e.preventDefault();
                pretrazi();
            }
        });
    }
    if (btnSvi) {
        btnSvi.addEventListener("click", function () {
            if (pretragaInput) pretragaInput.value = "";
            renderScenariji(sviScenariji);
            if (naslovLista) naslovLista.textContent = "Svi scenariji";
            btnSvi.style.display = "none";
        });
    }

    PoziviAjaxFetch.getScenarios(function (status, data) {
        if (status === 200 && Array.isArray(data)) {
            sviScenariji = data;
            renderScenariji(sviScenariji);
        }
    });
});
