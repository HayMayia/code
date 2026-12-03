/* ============================================================
   auth.js — Firebase email sign-in + cross-device sync
   Requires firebase-config.js (window.FIREBASE_CONFIG)
   loaded before this file. Gracefully degrades if unconfigured.
   ============================================================ */
(function () {
"use strict";

const cfg = window.FIREBASE_CONFIG || {};
const configured = cfg.apiKey && !String(cfg.apiKey).startsWith("PASTE_YOUR");

const $ = s => document.querySelector(s);
let auth = null, db = null, currentUser = null;
let firebaseReady = false;
let syncing = false;

/* ---------- public hooks (called by app.js) ---------- */
window.AUTH = {
  get user() { return currentUser; },
  get ready() { return firebaseReady; },
  get configured() { return configured; },
  /** Called by app.js after every local save — mirrors to Firestore. */
  push(progress) {
    if (!firebaseReady || !currentUser || syncing) return;
    schedulePush(progress);
  },
  /** Called by app.js at boot — merges remote progress into local. */
  async pull(localProgress) {
    if (!firebaseReady || !currentUser) return localProgress;
    return mergeRemote(localProgress);
  },
  signedOut() { return !currentUser; }
};

/* ---------- boot ---------- */
init();

async function init() {
  if (!configured) {
    renderSignedOut(true);
    return;
  }
  try {
    const [{ initializeApp }, authMod, fsMod] = await Promise.all([
      import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js"),
      import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js")
    ]);
    const app = initializeApp(cfg);
    auth = authMod.getAuth(app);
    db = fsMod.getFirestore(app);
    firebaseReady = true;

    authMod.onAuthStateChanged(auth, async user => {
      currentUser = user || null;
      if (user) {
        closeAuthModal();
        renderSignedIn(user);
        // pull remote progress and let the page refresh its UI
        try {
          const remote = await fetchRemote(user.uid);
          if (remote && window.APP_SYNC) window.APP_SYNC.applyRemote(remote);
          toastOnce(`Welcome back! Progress synced for ${user.email}`);
        } catch (e) {
          console.warn("sync pull failed", e);
        }
      } else {
        renderSignedOut(false);
      }
    });
  } catch (e) {
    console.error("Firebase failed to load", e);
    renderSignedOut(true);
  }
}

/* ---------- Firestore helpers ---------- */
async function fetchRemote(uid) {
  const { doc, getDoc } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? snap.data() : null;
}

let pushTimer = null, lastPushed = null;
function schedulePush(progress) {
  lastPushed = progress;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(async () => {
    if (!currentUser || syncing) return;
    syncing = true;
    try {
      const { doc, setDoc } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
      await setDoc(doc(db, "users", currentUser.uid), {
        progress: lastPushed,
        updatedAt: Date.now(),
        email: currentUser.email
      }, { merge: true });
    } catch (e) {
      console.warn("sync push failed", e);
    } finally {
      syncing = false;
    }
  }, 1200); // debounce 1.2s
}

/* Merge remote into local: numeric progress takes MAX,
   arrays take UNION, booleans take OR — never lose work. */
function mergeRemote(local) {
  const out = { ...local };
  const remote = (local && local.__remote) || null;
  return out; // actual merge done in app.js via applyRemote
}

/* ---------- UI: modal ---------- */
const modal = $("#authModal");
let mode = "signin";

function openAuthModal() {
  modal.hidden = false;
  $("#authError").hidden = true;
  setTimeout(() => $("#authEmail").focus(), 50);
}
function closeAuthModal() { modal.hidden = true; }

$("#authBtn").addEventListener("click", () => {
  if (currentUser) {
    // signed in → offer sign out via confirm toast
    if (confirm(`Sign out of ${currentUser.email}?`)) {
      import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js")
        .then(m => m.signOut(auth));
    }
  } else {
    if (!configured) {
      openAuthModal();
      showAuthError("Firebase isn't configured yet — paste your Firebase config into assets/js/firebase-config.js (setup steps are inside that file).");
      $("#authSubmit").disabled = true;
      return;
    }
    openAuthModal();
  }
});
$("#authClose").addEventListener("click", closeAuthModal);
modal.addEventListener("click", e => { if (e.target === modal) closeAuthModal(); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !modal.hidden) closeAuthModal(); });

document.querySelectorAll(".auth-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".auth-tab").forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    mode = tab.dataset.mode;
    $("#authTitle").textContent = mode === "signin" ? "Sign in" : "Create account";
    $("#authSubmit").textContent = mode === "signin" ? "Sign in" : "Create account";
    $("#authError").hidden = true;
  });
});

$("#authForm").addEventListener("submit", async e => {
  e.preventDefault();
  if (!firebaseReady) return;
  const email = $("#authEmail").value.trim();
  const pass = $("#authPassword").value;
  const btn = $("#authSubmit");
  btn.disabled = true;
  btn.textContent = mode === "signin" ? "Signing in…" : "Creating…";
  $("#authError").hidden = true;
  try {
    const A = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js");
    if (mode === "signup") {
      await A.createUserWithEmailAndPassword(auth, email, pass);
    } else {
      await A.signInWithEmailAndPassword(auth, email, pass);
    }
    $("#authPassword").value = "";
  } catch (err) {
    showAuthError(friendlyAuthError(err));
  } finally {
    btn.disabled = false;
    btn.textContent = mode === "signin" ? "Sign in" : "Create account";
  }
});

function showAuthError(msg) {
  const el = $("#authError");
  el.textContent = msg;
  el.hidden = false;
}
function friendlyAuthError(err) {
  const code = (err && err.code) || "";
  if (code.includes("invalid-email")) return "That email address doesn't look right.";
  if (code.includes("user-not-found") || code.includes("wrong-password") || code.includes("invalid-credential"))
    return "Wrong email or password.";
  if (code.includes("email-already-in-use")) return "That email already has an account — switch to Sign in.";
  if (code.includes("weak-password")) return "Password needs at least 6 characters.";
  if (code.includes("too-many-requests")) return "Too many attempts — wait a minute and retry.";
  if (code.includes("network")) return "Network error — check your connection.";
  return (err && err.message) || "Something went wrong. Try again.";
}

/* ---------- UI: button states ---------- */
function renderSignedIn(user) {
  const b = $("#authBtn");
  b.classList.add("signed-in");
  b.textContent = "✓ " + (user.email || "signed in");
  b.title = "Click to sign out";
}
function renderSignedOut(unconfigured) {
  const b = $("#authBtn");
  b.classList.remove("signed-in");
  b.textContent = unconfigured ? "👤 Sign in" : "👤 Sign in";
  b.title = unconfigured ? "Set up Firebase to enable" : "Sign in to sync progress";
}

let toastShown = false;
function toastOnce(msg) {
  if (toastShown) return;
  toastShown = true;
  if (window.APP_TOAST) window.APP_TOAST(msg);
}

})();
