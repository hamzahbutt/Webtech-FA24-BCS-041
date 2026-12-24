// Used by login.html AND register.html

// After logging in, go back to the page the user came from (default: home).
// Only plain file names like "checkout.html" are allowed.
const params = new URLSearchParams(window.location.search);
let nextPage = params.get("next") || "index.html";
if (!/^[\w-]+\.html$/.test(nextPage)) {
  nextPage = "index.html";
}

const messageBox = document.getElementById("auth-message");

function showMessage(text) {
  messageBox.textContent = text;
  messageBox.hidden = false;
}

// Sends the form data to the server. On success: save the token and move on.
async function sendAuth(path, body, button, label) {
  messageBox.hidden = true;
  button.disabled = true;
  button.textContent = "PLEASE WAIT...";

  try {
    const response = await fetch(API_URL + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    const data = await response.json();

    if (!response.ok) {
      showMessage(data.error || "Something went wrong");
      return;
    }

    saveLogin(data.token, data.user);
    window.location.href = nextPage;
  } catch (error) {
    console.error(error);
    showMessage("Cannot reach the server. Is it running (npm start)?");
  } finally {
    button.disabled = false;
    button.textContent = label;
  }
}

// ----- Login page -----
const loginForm = document.getElementById("login-form");
if (loginForm) {
  loginForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (!email || !password) {
      showMessage("Enter your email and password");
      return;
    }
    sendAuth("/auth/login", { email, password },
             loginForm.querySelector("button"), "LOG IN");
  });
}

// ----- Register page -----
const registerForm = document.getElementById("register-form");
if (registerForm) {
  registerForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirm = document.getElementById("confirm").value;

    if (!/^[A-Za-z][A-Za-z '-]{1,49}$/.test(name)) {
      showMessage("Enter your name (letters only, at least 2 characters)");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      showMessage("Enter a valid email address");
      return;
    }
    if (password.length < 6) {
      showMessage("Password must be at least 6 characters");
      return;
    }
    if (password !== confirm) {
      showMessage("The two passwords do not match");
      return;
    }
    sendAuth("/auth/register", { name, email, password },
             registerForm.querySelector("button"), "CREATE ACCOUNT");
  });
}
