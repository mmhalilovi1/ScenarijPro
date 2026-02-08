const PoziviAjaxFetch = (function () {

    function handleResponse(response, callback) {
        response.json().then(data => callback(response.status, data))
            .catch(() => callback(response.status, null));
    }

    function handleError(err, callback) {
        callback(0, { message: "Greška pri komunikaciji sa serverom" });
    }

    const fetchOpts = { credentials: "include" };

    return {

        getScenarios: function (callback) {
            fetch("/api/scenarios", fetchOpts)
                .then(res => handleResponse(res, callback))
                .catch(err => handleError(err, callback));
        },

        postScenario: function (title, callback) {
            fetch("/api/scenarios", {
                credentials: "include",
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title })
            })
                .then(res => handleResponse(res, callback))
                .catch(err => handleError(err, callback));
        },

        login: function (username, password, callback) {
            fetch("/api/auth/login", {
                ...fetchOpts,
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password })
            })
                .then(res => handleResponse(res, callback))
                .catch(err => handleError(err, callback));
        },

        register: function (username, password, callback) {
            fetch("/api/auth/register", {
                ...fetchOpts,
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password })
            })
                .then(res => handleResponse(res, callback))
                .catch(err => handleError(err, callback));
        },

        logout: function (callback) {
            fetch("/api/auth/logout", { ...fetchOpts, method: "POST" })
                .then(res => handleResponse(res, callback))
                .catch(err => handleError(err, callback));
        },

        getAuthUser: function (callback) {
            fetch("/api/auth/me", fetchOpts)
                .then(res => handleResponse(res, callback))
                .catch(err => handleError(err, callback));
        },

        getUserProfile: function (callback) {
            fetch("/api/users/me", fetchOpts)
                .then(res => handleResponse(res, callback))
                .catch(err => handleError(err, callback));
        },

        updateUserProfile: function (data, callback) {
            fetch("/api/users/me", {
                ...fetchOpts,
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            })
                .then(res => handleResponse(res, callback))
                .catch(err => handleError(err, callback));
        },

        lockLine: function (scenarioId, lineId, userId, callback) {
            fetch(`/api/scenarios/${scenarioId}/lines/${lineId}/lock`, {
                ...fetchOpts,
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId })
            })
                .then(res => handleResponse(res, callback))
                .catch(err => handleError(err, callback));
        },

        unlockLine: function (scenarioId, lineId, userId, callback) {
            fetch(`/api/scenarios/${scenarioId}/lines/${lineId}/unlock`, {
                ...fetchOpts,
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId })
            })
                .then(res => handleResponse(res, callback))
                .catch(err => handleError(err, callback));
        },

        updateLine: function (scenarioId, lineId, userId, newText, callback) {
            fetch(`/api/scenarios/${scenarioId}/lines/${lineId}`, {
                ...fetchOpts,
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId, newText })
            })
                .then(res => handleResponse(res, callback))
                .catch(err => handleError(err, callback));
        },

        lockCharacter: function (scenarioId, characterName, userId, callback) {
            fetch(`/api/scenarios/${scenarioId}/characters/lock`, {
                ...fetchOpts,
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId, characterName })
            })
                .then(res => handleResponse(res, callback))
                .catch(err => handleError(err, callback));
        },

        updateCharacter: function (scenarioId, userId, oldName, newName, callback) {
            fetch(`/api/scenarios/${scenarioId}/characters/update`, {
                ...fetchOpts,
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId, oldName, newName })
            })
                .then(res => handleResponse(res, callback))
                .catch(err => handleError(err, callback));
        },

        getDeltas: function (scenarioId, since, callback) {
            fetch(`/api/scenarios/${scenarioId}/deltas?since=${since}`, fetchOpts)
                .then(res => handleResponse(res, callback))
                .catch(err => handleError(err, callback));
        },

        getScenario: function (scenarioId, callback) {
            fetch(`/api/scenarios/${scenarioId}`, fetchOpts)
                .then(res => handleResponse(res, callback))
                .catch(err => handleError(err, callback));
        }
    };
})();
