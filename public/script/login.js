const ALLOWED_DOMAIN = "@sanpablo.sti.edu.ph";

const signupFormEl = document.getElementById("signupFormEl");
const signinFormEl = document.getElementById("signinFormEl");
const signupForm = document.getElementById("signupForm");
const signinForm = document.getElementById("signinForm");
const tabToggles = document.querySelectorAll(".tab-toggle");

// Tab Switching Logic
const switchTab = (tab) => {
  const isSignup = tab === "signup";
  signupForm?.classList.toggle("hidden", !isSignup);
  signinForm?.classList.toggle("hidden", isSignup);
  clearAllErrors();
};

tabToggles.forEach((button) => {
  button.addEventListener("click", (event) => {
    event.preventDefault();
    switchTab(button.dataset.tab ?? "signin");
  });
});

// Utility Functions
function clearAllErrors() {
  document.querySelectorAll(".field-error").forEach((el) => (el.textContent = ""));
  document.querySelectorAll(".form-message").forEach((el) => {
    el.hidden = true;
    el.textContent = "";
  });
}

function showFieldError(elementId, message) {
  const el = document.getElementById(elementId);
  if (el) el.textContent = message;
}

function showFormMessage(containerId, message, isError = true) {
  const el = document.getElementById(containerId);
  if (!el) return;

  el.textContent = message;
  el.hidden = false;
  el.className = `form-message ${isError ? "error" : "success"}`;
}

function setLoading(buttonId, loading) {
  const btn = document.getElementById(buttonId);
  if (!btn) return;
  btn.disabled = loading;

  if (loading) {
    btn.textContent = "Please wait...";
  } else if (buttonId === "signupSubmitBtn") {
    btn.textContent = "Sign Up";
  } else {
    btn.textContent = "Sign In";
  }
}

function validateEmailDomain(email) {
  return email.toLowerCase().endsWith(ALLOWED_DOMAIN);
}

function getPasswordStrength(password) {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  const levels = [
    { label: "Very weak", color: "#e74c3c", width: "20%" },
    { label: "Weak", color: "#e67e22", width: "40%" },
    { label: "Fair", color: "#f1c40f", width: "60%" },
    { label: "Strong", color: "#2ecc71", width: "80%" },
    { label: "Very strong", color: "#27ae60", width: "100%" },
  ];

  return levels[Math.min(score, 4)];
}

// Signup Email Validation (Async/Await with Fetch API)
const signupEmail = document.getElementById("signupEmail");
signupEmail?.addEventListener("blur", async () => {
  const value = signupEmail.value.trim();
  if (!value || !validateEmailDomain(value)) return;

  try {
    const res = await fetch(`/api/auth/check-email?email=${encodeURIComponent(value)}`);
    const data = await res.json();
    if (data.taken) showFieldError("signupEmailError", "This email is already registered");
  } catch (error) {
    console.error("Email check failed:", error);
  }
});

// Password Strength Meter
const signupPassword = document.getElementById("signupPassword");
const passwordStrength = document.getElementById("passwordStrength");
const strengthFill = document.getElementById("strengthFill");
const strengthLabel = document.getElementById("strengthLabel");

signupPassword?.addEventListener("input", () => {
  const value = signupPassword.value;
  if (value.length === 0) {
    passwordStrength.hidden = true;
    return;
  }
  passwordStrength.hidden = false;
  const strength = getPasswordStrength(value);
  strengthFill.style.width = strength.width;
  strengthFill.style.backgroundColor = strength.color;
  strengthLabel.textContent = strength.label;
  strengthLabel.style.color = strength.color;
});

// Confirm Password Validation
const signupConfirmPassword = document.getElementById("signupConfirmPassword");
signupConfirmPassword?.addEventListener("input", () => {
  const errorEl = document.getElementById("signupConfirmPasswordError");
  if (signupConfirmPassword.value && signupConfirmPassword.value !== signupPassword?.value) {
    showFieldError("signupConfirmPasswordError", "Passwords do not match");
  } else if (errorEl) {
    errorEl.textContent = "";
  }
});

// Signup Form Submission
signupFormEl?.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearAllErrors();

  const email = document.getElementById("signupEmail").value.trim();
  const firstName = document.getElementById("signupFirstName").value.trim();
  const lastName = document.getElementById("signupLastName").value.trim();
  const middleInitial = document.getElementById("signupMiddleInitial").value.trim();
  const suffix = document.getElementById("signupSuffix").value.trim();
  const password = document.getElementById("signupPassword").value;
  const confirmPassword = document.getElementById("signupConfirmPassword").value;

  let hasError = false;

  if (!email) {
    showFieldError("signupEmailError", "Email is required");
    hasError = true;
  } else if (!validateEmailDomain(email)) {
    showFieldError("signupEmailError", `Only ${ALLOWED_DOMAIN} emails are allowed`);
    hasError = true;
  }

  if (!firstName) {
    showFieldError("signupFirstNameError", "First name is required");
    hasError = true;
  }

  if (!lastName) {
    showFieldError("signupLastNameError", "Last name is required");
    hasError = true;
  }

  if (password.length < 8) {
    showFieldError("signupPasswordError", "Password must be at least 8 characters");
    hasError = true;
  } else if (!/[A-Z]/.test(password)) {
    showFieldError("signupPasswordError", "Password must contain an uppercase letter");
    hasError = true;
  } else if (!/[0-9]/.test(password)) {
    showFieldError("signupPasswordError", "Password must contain a number");
    hasError = true;
  } else if (!/[^A-Za-z0-9]/.test(password)) {
    showFieldError("signupPasswordError", "Password must contain a special character");
    hasError = true;
  }

  if (password !== confirmPassword) {
    showFieldError("signupConfirmPasswordError", "Passwords do not match");
    hasError = true;
  }

  if (hasError) return;

  setLoading("signupSubmitBtn", true);

  try {
    const response = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include", // Ensures cookies/JWTs are sent with the request
      body: JSON.stringify({
        email,
        firstName,
        lastName,
        middleInitial,
        suffix,
        password,
        confirmPassword,
      }),
    });

    const data = await response.json();

    if (response.ok && data.success) {
      showFormMessage("signupMessage", "Account created! Redirecting...", false);
      setTimeout(() => {
        window.location.href = "../index.html";
      }, 1500);
    } else {
      if (data.errors) {
        data.errors.forEach((err) => {
          const fieldMap = {
            email: "signupEmailError",
            firstName: "signupFirstNameError",
            lastName: "signupLastNameError",
            password: "signupPasswordError",
            confirmPassword: "signupConfirmPasswordError",
          };
          showFieldError(fieldMap[err.path] ?? "signupMessage", err.msg);
        });
      } else {
        showFormMessage("signupMessage", data.message ?? "Signup failed. Please try again.");
      }
    }
  } catch (error) {
    showFormMessage("signinMessage", "Network error. Please check your connection and try again.");
  } finally {
    setLoading("signupSubmitBtn", false);
  }
});

const passwordToggle = document.querySelector(".password-toggle");
const passwordInput = document.getElementById("signinPassword");

passwordToggle?.addEventListener("click", () => {
  const isPassword = passwordInput.type === "password";
  passwordInput.type = isPassword ? "text" : "password";
  const icon = passwordToggle.querySelector("i");
  icon.className = isPassword ? "fa-regular fa-eye-slash" : "fa-regular fa-eye";
  passwordToggle.setAttribute("aria-label", isPassword ? "Hide password" : "Show password");
});

// Signin Form Submission
signinFormEl?.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearAllErrors();

  const email = document.getElementById("signinEmail").value.trim();
  const password = document.getElementById("signinPassword").value;

  let hasError = false;

  if (!email) {
    showFieldError("signinEmailError", "Email is required");
    hasError = true;
  }

  if (!password) {
    showFieldError("signinPasswordError", "Password is required");
    hasError = true;
  }

  if (hasError) return;

  setLoading("signinSubmitBtn", true);

  try {
    const response = await fetch("/api/auth/signin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (response.ok && data.success) {
      showFormMessage("signinMessage", "Signed in successfully! Redirecting...", false);
      setTimeout(() => {
        window.location.href = "../index.html";
      }, 1000);
    } else {
      showFormMessage("signinMessage", data.message ?? "Invalid email or password");
    }
  } catch (error) {
    showFormMessage("signinMessage", "Network error. Please check your connection and try again.");
  } finally {
    setLoading("signinSubmitBtn", false);
  }
});
