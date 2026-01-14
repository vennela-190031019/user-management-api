function setMsg(text) {
    const el = document.getElementById("msg");
    if (el) el.textContent = text;
  }
  
  function getToken() {
    return localStorage.getItem("access_token");
  }
  
  function setToken(token) {
    localStorage.setItem("access_token", token);
  }
  
  function clearToken() {
    localStorage.removeItem("access_token");
  }
  
  async function apiFetch(path, options = {}) {
    const token = getToken();
    const headers = options.headers ? options.headers : {};
  
    // JSON by default for POST/PUT
    if (options.body && !headers["Content-Type"]) {
      headers["Content-Type"] = "application/json";
    }
  
    // Add Authorization if token exists
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  
    const resp = await fetch(path, { ...options, headers });
    const text = await resp.text();
  
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { /* ignore */ }
  
    if (!resp.ok) {
      const detail = (data && data.detail) ? JSON.stringify(data.detail) : (text || resp.statusText);
      throw new Error(detail);
    }
  
    return data;
  }
  
  // Register page
  const registerForm = document.getElementById("registerForm");
  if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      setMsg("");
  
      const form = new FormData(registerForm);
      const payload = {
        full_name: form.get("full_name"),
        email: form.get("email"),
        password: form.get("password"),
      };
  
      try {
        const res = await apiFetch("/register", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setMsg(`Registered: ${res.email}. Now you can login.`);
      } catch (err) {
        setMsg(`Register failed: ${err.message}`);
      }
    });
  }
  
  // Login page
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      setMsg("");
  
      const form = new FormData(loginForm);
      const payload = {
        email: form.get("email"),
        password: form.get("password"),
      };
  
      try {
        const res = await apiFetch("/login", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setToken(res.access_token);
        setMsg("Login success. Redirecting to dashboard...");
        window.location.href = "/dashboard";
      } catch (err) {
        setMsg(`Login failed: ${err.message}`);
      }
    });
  }
  
  // Dashboard page
  const meBox = document.getElementById("meBox");
  const usersBox = document.getElementById("usersBox");
  if (meBox && usersBox) {
    (async () => {
      const token = getToken();
      if (!token) {
        setMsg("You are not logged in. Redirecting to login...");
        window.location.href = "/login";
        return;
      }
  
      try {
        const me = await apiFetch("/me");
        meBox.textContent = JSON.stringify(me, null, 2);
  
        const users = await apiFetch("/users");
        usersBox.textContent = JSON.stringify(users, null, 2);
      } catch (err) {
        setMsg(`Error: ${err.message}`);
        // Token might be invalid/expired
        clearToken();
        setTimeout(() => (window.location.href = "/login"), 800);
      }
    })();
  }
  
  // Logout
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      clearToken();
      window.location.href = "/login";
    });
  }
  