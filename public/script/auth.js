const authLink = document.getElementById("authLink");
const authUserName = document.getElementById("authUserName");
const signOutButton = document.getElementById("signOutButton");

function setAuthenticatedState(user) {
  if (authLink) authLink.hidden = true;
  if (authUserName) {
    authUserName.hidden = false;
    authUserName.textContent = `${user.firstName} ${user.lastName}`;
  }
  if (signOutButton) signOutButton.hidden = false;
}

function setGuestState() {
  if (authLink) authLink.hidden = false;
  if (authUserName) authUserName.hidden = true;
  if (signOutButton) signOutButton.hidden = true;
}

export async function initAuth() {
  // Set up sign-out handler
  signOutButton?.addEventListener("click", async () => {
    try {
      await fetch("/api/auth/signout", {
        method: "POST",
        credentials: "include",
      });
    } catch {}
    localStorage.removeItem("userRole");
    localStorage.removeItem("accountType");
    window.location.reload();
  });

  // Check current auth state
  try {
    const res = await fetch("/api/auth/me", { credentials: "include" });
    if (!res.ok) {
      setGuestState();
      return null;
    }
    const data = await res.json();
    if (data.success && data.user) {
      setAuthenticatedState(data.user);
      return data.user;
    }
    setGuestState();
    return null;
  } catch {
    setGuestState();
    return null;
  }
}
