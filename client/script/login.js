const signupForm = document.getElementById("signupForm")
const signinForm = document.getElementById("signinForm")

const signupFeedback = signupForm ? signupForm.querySelector(".feedbackErrors") : null
const signinFeedback = signinForm ? signinForm.querySelector(".feedbackErrors") : null

const ALLOWED_DOMAIN = "@sanpablo.sti.edu.ph";
const MAX_ATTEMPTS = 10;
const ATTEMPT_WINDOW = 15 * 60 * 1000;

const strengthColors = {
    0: { label: "Very Weak", color: "#e74c3c" },
    1: { label: "Weak", color: "#e67e22" },
    2: { label: "Good", color: "#3498db" },
    3: { label: "Strong", color: "#2ecc71" },
};

function getPasswordStrength(password) {
    if (!password) return { score: -1 };
    if (typeof zxcvbn === "function") {
        const result = zxcvbn(password);
        return { score: result.score };
    }
    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasSymbol = /[!@#$%^&*()_\-+=<>?/{}~|]/.test(password);
    const len = password.length;
    let score = 0;
    if (len >= 12) score++;
    if (hasUpper && hasLower) score++;
    if (hasNumber) score++;
    if (hasSymbol) score++;
    return { score: Math.min(score, 3) };
}

function updateStrengthMeter(password) {
    const bars = document.querySelectorAll("#signupPasswordStrength .strengthBar");
    const label = document.getElementById("signupStrengthLabel");
    const s = getPasswordStrength(password);

    if (!password || s.score < 0) {
        bars.forEach(b => b.style.backgroundColor = "#e0e0e0");
        if (label) label.textContent = "";
        return;
    }

    const info = s.score >= 0 && s.score <= 3 ? strengthColors[s.score] : strengthColors[3];
    bars.forEach((bar, i) => {
        bar.style.backgroundColor = i <= s.score ? info.color : "#e0e0e0";
    });
    if (label) {
        label.textContent = info.label;
        label.style.color = info.color;
    }
}

function isPasswordStrongEnough(password) {
    const s = getPasswordStrength(password);
    return s.score >= 2;
}

function setupPasswordToggle(inputId, toggleId) {
    const input = document.getElementById(inputId);
    const toggle = document.getElementById(toggleId);
    if (!input || !toggle) return;
    toggle.addEventListener("click", () => {
        const isPassword = input.type === "password";
        input.type = isPassword ? "text" : "password";
        toggle.innerHTML = isPassword ? '<i class="fa-regular fa-eye-slash"></i>' : '<i class="fa-regular fa-eye"></i>';
    });
}

setupPasswordToggle("signinPassword", "signinPasswordToggle");

const signupPwd = document.getElementById("signupPassword");
if (signupPwd) {
    signupPwd.addEventListener("input", () => updateStrengthMeter(signupPwd.value));
}

// Checkbox toggles submit button
const rememberMe1 = document.getElementById("rememberMe1");
const signupSubmitBtn = signupForm ? signupForm.querySelector(".submitBtn") : null;
if (rememberMe1 && signupSubmitBtn) {
    rememberMe1.addEventListener("change", () => {
        signupSubmitBtn.disabled = !rememberMe1.checked;
    });
}

// Auto-validate email hint
const signupEmailInput = document.getElementById("signupEmail");
const signupEmailError = document.getElementById("signupEmailError");
if (signupEmailInput && signupEmailError) {
    signupEmailInput.addEventListener("input", () => {
        const val = signupEmailInput.value.trim();
        if (!val) {
            signupEmailError.textContent = "";
            signupEmailError.classList.remove("show");
        } else if (!val.toLowerCase().endsWith(ALLOWED_DOMAIN)) {
            signupEmailError.textContent = `Use ${ALLOWED_DOMAIN} email`;
            signupEmailError.classList.add("show");
        } else {
            signupEmailError.textContent = "";
            signupEmailError.classList.remove("show");
        }
    });
}

// Auto-validate password hint
const signupPasswordInput = document.getElementById("signupPassword");
const signupPasswordError = document.getElementById("signupPasswordError");
if (signupPasswordInput && signupPasswordError) {
    signupPasswordInput.addEventListener("input", () => {
        const val = signupPasswordInput.value;
        if (!val) {
            signupPasswordError.textContent = "";
            signupPasswordError.classList.remove("show");
        } else if (val.length < 12) {
            signupPasswordError.textContent = "At least 12 characters needed";
            signupPasswordError.classList.add("show");
        } else if (!isPasswordStrongEnough(val)) {
            signupPasswordError.textContent = "Add uppercase, numbers, or symbols for strength";
            signupPasswordError.classList.add("show");
        } else {
            signupPasswordError.textContent = "";
            signupPasswordError.classList.remove("show");
        }
    });
}

// Toast notification system
function showToast(message, type) {
    const existing = document.querySelector(".toast-notification");
    if (existing) existing.remove();
    const toast = document.createElement("div");
    toast.className = "toast-notification";
    toast.textContent = message;
    toast.dataset.type = type;
    document.body.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add("show"));
    setTimeout(() => {
        toast.classList.remove("show");
        setTimeout(() => toast.remove(), 300);
    }, 1000);
}

function showFieldError(inputId, message) {
    const err = document.getElementById(inputId + "Error");
    if (!err) return;
    err.textContent = message;
    err.classList.add("show");
}

function clearFieldErrors(formEl) {
    formEl.querySelectorAll(".fieldError.show").forEach(el => {
        el.textContent = "";
        el.classList.remove("show");
    });
    formEl.querySelectorAll(".hasError").forEach(el => el.classList.remove("hasError"));
}

function showSummaryError(container, message) {
    container.innerHTML = "";
    const list = document.createElement("ul");
    const li = document.createElement("li");
    li.textContent = message;
    list.appendChild(li);
    container.appendChild(list);
    container.classList.add("show");
}

function clearSummaryError(container) {
    container.innerHTML = "";
    container.classList.remove("show");
}

function showFeedback(container, errors) {
    const form = container.closest(".formSide");
    clearFieldErrors(form);
    clearSummaryError(container);

    if (!errors.length) return;

    let hasFieldErrors = false;
    errors.forEach(e => {
        if (e.input && e.input.id) {
            showFieldError(e.input.id, e.message);
            e.input.classList.add("hasError");
            hasFieldErrors = true;
        } else if (e.message) {
            showSummaryError(container, e.message);
        }
    });

    if (!hasFieldErrors && errors.length === 1 && errors[0].message) {
        showSummaryError(container, errors[0].message);
    }
}

function showFormMessage(container, text, isError) {
    const existing = container.querySelector(".form-message");
    if (existing) existing.remove();
    const msg = document.createElement("div");
    msg.className = "form-message";
    msg.textContent = text;
    msg.style.cssText = isError
        ? "padding:10px;border-radius:8px;background:rgba(231,76,60,0.15);color:#e74c3c;text-align:center;font-size:1.3rem;"
        : "padding:10px;border-radius:8px;background:rgba(60,219,192,0.2);color:#3CDBC0;text-align:center;font-size:1.3rem;";
    container.querySelector("form").appendChild(msg);
}

function setUserRole(role, accountType) {
    try {
        localStorage.setItem("userRole", role);
        localStorage.setItem("accountType", accountType);
    } catch (e) {
        console.warn("localStorage unavailable:", e.message);
    }
}

function tryAutoSignin() {
    try {
        const data = localStorage.getItem("nexiauto");
        if (!data) return;
        const { email } = JSON.parse(data);
        if (email) {
            const signinEmail = document.getElementById("signinEmail");
            const rememberMe2 = document.getElementById("rememberMe2");
            if (signinEmail) signinEmail.value = email;
            if (rememberMe2) rememberMe2.checked = true;
        }
    } catch {}
}
tryAutoSignin();

// Check for signup notification on page load
function checkSignupNotification() {
    const params = new URLSearchParams(window.location.search);
    const status = params.get("signup");
    if (status === "success") {
        showToast("Sign up successful! Please sign in.", "success");
        const cleanUrl = window.location.origin + window.location.pathname;
        window.history.replaceState({}, "", cleanUrl);
    }
}
checkSignupNotification();

function getSignupErrors() {
    const errors = [];
    const email = document.getElementById("signupEmail");
    const first = document.getElementById("signupFirst");
    const last = document.getElementById("signupLast");
    const pwd = document.getElementById("signupPassword");
    const confirmPwd = document.getElementById("signupConfirmPwd");

    if (!email.value.trim()) {
        errors.push({ input: email, message: "Email is required." });
    } else if (!email.value.trim().toLowerCase().endsWith(ALLOWED_DOMAIN)) {
        errors.push({ input: email, message: `Only ${ALLOWED_DOMAIN} emails are allowed.` });
    }
    if (!first.value.trim()) {
        errors.push({ input: first, message: "First name is required." });
    }
    if (!last.value.trim()) {
        errors.push({ input: last, message: "Last name is required." });
    }
    if (!pwd.value) {
        errors.push({ input: pwd, message: "Password is required." });
    } else if (pwd.value.length < 12) {
        errors.push({ input: pwd, message: "Password must be at least 12 characters." });
    } else if (!isPasswordStrongEnough(pwd.value)) {
        errors.push({ input: pwd, message: "Password is too weak. Use a mix of upper, lower, numbers, and symbols." });
    }
    if (!confirmPwd.value) {
        errors.push({ input: confirmPwd, message: "Please confirm your password." });
    } else if (pwd.value !== confirmPwd.value) {
        errors.push({ input: confirmPwd, message: "Passwords do not match." });
    }
    return errors;
}

function getSigninErrors() {
    const errors = [];
    const email = document.getElementById("signinEmail");
    const pwd = document.getElementById("signinPassword");

    if (!email.value.trim()) {
        errors.push({ input: email, message: "Email is required." });
    } else if (!email.value.trim().toLowerCase().endsWith(ALLOWED_DOMAIN)) {
        errors.push({ input: email, message: `Only ${ALLOWED_DOMAIN} emails are allowed.` });
    }
    if (!pwd.value) {
        errors.push({ input: pwd, message: "Password is required." });
    }
    return errors;
}

function getSigninAttempts() {
    try {
        const raw = localStorage.getItem("signinAttempts");
        if (!raw) return { count: 0, first: 0 };
        const data = JSON.parse(raw);
        if (Date.now() - data.first > ATTEMPT_WINDOW) {
            localStorage.removeItem("signinAttempts");
            return { count: 0, first: 0 };
        }
        return data;
    } catch { return { count: 0, first: 0 }; }
}

function recordSigninAttempt() {
    try {
        const current = getSigninAttempts();
        const updated = { count: current.count + 1, first: current.first || Date.now() };
        localStorage.setItem("signinAttempts", JSON.stringify(updated));
        return updated;
    } catch { return { count: 0, first: 0 }; }
}

function resetSigninAttempts() {
    try { localStorage.removeItem("signinAttempts"); } catch {}
}

// Signup form handler
if (signupForm) {
    signupForm.querySelector("form").addEventListener("submit", e => {
        e.preventDefault();
        const existing = signupForm.querySelector(".form-message");
        if (existing) existing.remove();
        const errors = getSignupErrors();
        if (errors.length) {
            showFeedback(signupFeedback, errors);
            return;
        }
        showFeedback(signupFeedback, []);

        const email = document.getElementById("signupEmail").value.trim();
        const first = document.getElementById("signupFirst").value.trim();
        const last = document.getElementById("signupLast").value.trim();
        const password = document.getElementById("signupPassword").value;
        const rememberMe = document.getElementById("rememberMe1").checked;

        signupSubmitBtn.disabled = true;
        signupSubmitBtn.textContent = "Creating account...";

        setTimeout(() => {
            fetch("/api/auth/signup", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, fullName: `${first} ${last}`, password })
            })
            .then(res => res.json())
            .then(data => {
                signupSubmitBtn.disabled = false;
                signupSubmitBtn.textContent = "Sign Up";
                if (data.error) {
                    const errInput = document.getElementById("signupEmail");
                    showFeedback(signupFeedback, [{ input: errInput, message: data.error }]);
                    return;
                }
                if (rememberMe) {
                    try { localStorage.setItem("nexiauto", JSON.stringify({ email, fullName: `${first} ${last}` })); } catch {}
                }
                setUserRole(data.role || "member", data.department || "None");
                window.location.href = "../indexes/login.html?signup=success";
            })
            .catch(() => {
                signupSubmitBtn.disabled = false;
                signupSubmitBtn.textContent = "Sign Up";
                showFeedback(signupFeedback, [{ input: document.getElementById("signupEmail"), message: "Server error. Please try again." }]);
            });
        }, 500);
    });
}

// Signin form handler
if (signinForm) {
    signinForm.querySelector("form").addEventListener("submit", e => {
        e.preventDefault();
        const existing = signinForm.querySelector(".form-message");
        if (existing) existing.remove();

        const attempts = getSigninAttempts();
        if (attempts.count >= MAX_ATTEMPTS) {
            const remaining = Math.ceil((ATTEMPT_WINDOW - (Date.now() - attempts.first)) / 60000);
            showToast(`Too many attempts. Try again in ${remaining} minute(s).`, "error");
            return;
        }

        const errors = getSigninErrors();
        if (errors.length) {
            recordSigninAttempt();
            showFeedback(signinFeedback, errors);
            return;
        }
        showFeedback(signinFeedback, []);

        const email = document.getElementById("signinEmail").value.trim();
        const password = document.getElementById("signinPassword").value;
        const rememberMe = document.getElementById("rememberMe2").checked;

        const signinSubmitBtn = signinForm.querySelector(".submitBtn");
        signinSubmitBtn.disabled = true;
        signinSubmitBtn.textContent = "Signing in...";

        fetch("/api/auth/signin", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        })
        .then(res => res.json())
        .then(data => {
            signinSubmitBtn.disabled = false;
            signinSubmitBtn.textContent = "Sign In";
            if (data.error) {
                recordSigninAttempt();
                showToast(data.error, "error");
                return;
            }
            resetSigninAttempts();
            if (rememberMe) {
                try { localStorage.setItem("nexiauto", JSON.stringify({ email })); } catch {}
            } else {
                try { localStorage.removeItem("nexiauto"); } catch {}
            }
            setUserRole(data.role || "regular", data.department || "General");
            showToast("Sign in successful!", "success");
            setTimeout(() => {
                window.location.href = "../index.html";
            }, 1000);
        })
        .catch(() => {
            signinSubmitBtn.disabled = false;
            signinSubmitBtn.textContent = "Sign In";
            recordSigninAttempt();
            showToast("Server error. Please try again.", "error");
        });
    });
}
