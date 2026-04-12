document.addEventListener("DOMContentLoaded", function () {

    PoziviAjaxFetch.getAuthUser(function (status) {
        if (status !== 200) {
            window.location.href = "/HTML/login.html";
            return;
        }
        ucitajProfil();
    });

    function ucitajProfil() {
        PoziviAjaxFetch.getUserProfile(function (status, data) {
            if (status !== 200 || !data) return;
            const imeEl = document.getElementById("ime");
            const emailEl = document.getElementById("email-input");
            const brEl = document.getElementById("br-elemenata");
            const tfaEl = document.getElementById("tfa");
            const freqEl = document.getElementById("frequency");
            if (imeEl) imeEl.value = data.displayName || "";
            if (emailEl) emailEl.value = data.email || "";
            if (brEl) brEl.value = data.brElemenata != null ? data.brElemenata : 10;
            if (tfaEl) tfaEl.checked = !!data.tfaEnabled;
            if (freqEl) freqEl.value = data.notificationFrequency || "daily";
            const channel = data.notificationChannel || "email";
            const radioEmail = document.getElementById("komunikacija-email");
            const radioSms = document.getElementById("komunikacija-sms");
            const radioNone = document.getElementById("komunikacija-none");
            if (radioEmail) radioEmail.checked = channel === "email";
            if (radioSms) radioSms.checked = channel === "sms";
            if (radioNone) radioNone.checked = channel === "none";
        });
    }

    document.getElementById("spasi").addEventListener("click", function () {
        const imeEl = document.getElementById("ime");
        const emailEl = document.getElementById("email-input");
        const brEl = document.getElementById("br-elemenata");
        const sifraEl = document.getElementById("sifra");
        const tfaEl = document.getElementById("tfa");
        const freqEl = document.getElementById("frequency");
        const komEl = document.querySelector('input[name="komunikacija"]:checked');
        const poruka = document.getElementById("poruka-profil");

        const data = {
            displayName: imeEl ? imeEl.value.trim() : "",
            email: emailEl ? emailEl.value.trim() : "",
            brElemenata: brEl ? parseInt(brEl.value, 10) : 10,
            notificationFrequency: freqEl ? freqEl.value : "daily",
            notificationChannel: komEl ? komEl.value : "email",
            tfaEnabled: tfaEl ? tfaEl.checked : false
        };
        if (sifraEl && sifraEl.value.trim()) {
            data.newPassword = sifraEl.value;
        }

        PoziviAjaxFetch.updateUserProfile(data, function (status, res) {
            poruka.style.display = "block";
            if (status === 200) {
                poruka.textContent = "Promjene su spremljene.";
                poruka.style.color = "#060";
                poruka.style.background = "#ddffdd";
                if (sifraEl) sifraEl.value = "";
            } else {
                poruka.textContent = (res && res.message) || "Greška pri spremanju.";
                poruka.style.color = "#c00";
                poruka.style.background = "#ffdddd";
            }
        });
    });
});
