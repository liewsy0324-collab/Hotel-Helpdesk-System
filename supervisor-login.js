console.log("supervisor-login.js loaded");

const SUPABASE_URL = "https://cfnblxsmgattidymaqjb.supabase.co";
const SUPABASE_KEY = "sb_publishable_zkZUJJa7hj8tWd8tPRxJUA_iJVk_TgG";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY,
    {
        auth: {
            storageKey: "supervisor_auth"
        }
    }
);

const loginForm = document.getElementById("login-form");
const loginMessage = document.getElementById("login-message");



// Allow arrow keys to move between textboxes
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");

usernameInput.addEventListener("keydown", function (event) {
    if (event.key === "ArrowDown") {
        event.preventDefault();
        passwordInput.focus();
    }
});

passwordInput.addEventListener("keydown", function (event) {
    if (event.key === "ArrowUp") {
        event.preventDefault();
        usernameInput.focus();
    }
});



loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    loginMessage.textContent = "Signing in...";

    const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: email,
        password: password
    });

    if (error) {
        loginMessage.textContent =
            "Login failed. Check your email and password.";
        console.error("Supabase login error:", error.message);
        return;
    }

    const userId = data.user.id;

    const { data: profile, error: profileError } = await supabaseClient
        .from("profiles")
        .select("role, is_active")
        .eq("id", userId)
        .single();

    if (
        profileError ||
        !profile ||
        profile.role !== "supervisor" ||
        profile.is_active !== true
    ) {
        await supabaseClient.auth.signOut({ scope: "local" });

        if (profile && profile.is_active === false) {
            loginMessage.textContent =
                "Your account is inactive. Please contact the administrator.";
        } else if (profile && profile.role !== "supervisor") {
            loginMessage.textContent =
                "This login is for supervisor accounts only.";
        } else {
            loginMessage.textContent =
                "Unable to verify your account. Please try again.";
        }

        console.error("Account verification failed:", profileError);
        return;
    }

    console.log("Active supervisor account verified.");
    window.location.href = "supervisor-dashboard.html";
});