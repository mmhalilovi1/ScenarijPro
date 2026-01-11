document.addEventListener("DOMContentLoaded", function () {

    const btnNovi = document.getElementById("btn-novi-projekat");

    if (!btnNovi) {
        console.warn("Dugme za novi projekat nije pronađeno.");
        return;
    }

    btnNovi.onclick = function () {
        const title = prompt("Unesite naziv novog scenarija:");

        if (!title || title.trim() === "") {
            alert("Naziv scenarija je obavezan.");
            return;
        }

        PoziviAjaxFetch.postScenario(title.trim(), (status, data) => {

            if (status === 201 || status === 200) {
                alert("Scenarij uspješno kreiran!");
                window.location.href = `writing.html?id=${data.id}`;
            } else {
                alert(data?.message || "Greška pri kreiranju scenarija.");
            }
        });
    };
});
