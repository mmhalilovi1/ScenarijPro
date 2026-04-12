(function () {
    const tabLogin = document.getElementById("tab-login");
    const tabRegister = document.getElementById("tab-register");
    const panelLogin = document.getElementById("panel-login");
    const panelRegister = document.getElementById("panel-register");
    const formLogin = document.getElementById("form-login");
    const formRegister = document.getElementById("form-register");
    const loginMsg = document.getElementById("login-msg");
    const regMsg = document.getElementById("reg-msg");

    function showMsg(el, text, isError) {
        el.textContent = text;
        el.className = "auth-msg " + (isError ? "error" : "success");
    }

    tabLogin.addEventListener("click", function () {
        tabLogin.classList.add("active");
        tabRegister.classList.remove("active");
        panelLogin.classList.add("active");
        panelRegister.classList.remove("active");
        loginMsg.className = "auth-msg";
    });

    tabRegister.addEventListener("click", function () {
        tabRegister.classList.add("active");
        tabLogin.classList.remove("active");
        panelRegister.classList.add("active");
        panelLogin.classList.remove("active");
        regMsg.className = "auth-msg";
    });

    formLogin.addEventListener("submit", function (e) {
        e.preventDefault();
        const username = document.getElementById("login-username").value.trim();
        const password = document.getElementById("login-password").value;
        if (!username || !password) {
            showMsg(loginMsg, "Unesite korisničko ime i šifru.", true);
            return;
        }
        PoziviAjaxFetch.login(username, password, function (status, data) {
            if (status === 200) {
                window.location.href = "/HTML/projects.html";
            } else {
                showMsg(loginMsg, (data && data.message) || "Greška pri prijavi.", true);
            }
        });
    });

    formRegister.addEventListener("submit", function (e) {
        e.preventDefault();
        const username = document.getElementById("reg-username").value.trim();
        const password = document.getElementById("reg-password").value;
        if (username.length < 2) {
            showMsg(regMsg, "Korisničko ime mora imati najmanje 2 znaka.", true);
            return;
        }
        if (password.length < 4) {
            showMsg(regMsg, "Šifra mora imati najmanje 4 znaka.", true);
            return;
        }
        PoziviAjaxFetch.register(username, password, function (status, data) {
            if (status === 201 || status === 200) {
                window.location.href = "/HTML/projects.html";
            } else {
                showMsg(regMsg, (data && data.message) || "Greška pri registraciji.", true);
            }
        });
    });
})();
