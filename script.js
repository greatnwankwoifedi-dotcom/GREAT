
/* =========================================
   GREAT CHAT - Main website interactions
   ========================================= */

// 1. SUPABASE SETTINGS
// Replace these two values with your own Supabase details.
const SUPABASE_URL ="https://liqefnrrdqeasufkdtgp.supabase.co/rest/v1/" ;
const SUPABASE_KEY = "sb_publishable_F95_FVqsRS3icgHvAvxYsA_E97iOxax";

let supabaseClient = null;

if (
  window.supabase &&
  SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_KEY.includes("YOUR_SUPABASE")
) {
  supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
  );
}

// 2. HELPER FUNCTIONS
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

const toast = $("#toast");
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}

function refreshIcons() {
  if (window.lucide) lucide.createIcons();
}

// 3. PAGE NAVIGATION
const viewNames = [
  "feed", "messages", "friends", "groups",
  "saved", "profile", "settings"
];

function showView(view) {
  if (!viewNames.includes(view)) return;

  viewNames.forEach(name => {
    const panel = document.getElementById(name + "View");
    if (panel) panel.classList.toggle("active", name === view);
  });

  $$("[data-view]").forEach(button => {
    button.classList.toggle("active", button.dataset.view === view);
  });

  window.scrollTo({ top: 0, behavior: "smooth" });
}

$$("[data-view]").forEach(button => {
  button.addEventListener("click", () => showView(button.dataset.view));
});

$$("[data-open]").forEach(button => {
  button.addEventListener("click", () => showView(button.dataset.open));
});

$("#topHome").addEventListener("click", () => showView("feed"));
$("#topMessages").addEventListener("click", () => showView("messages"));
$("#topNotifications").addEventListener("click", () => {
  showToast("You have no new notifications yet.");
});
$("#profileButton").addEventListener("click", () => showView("profile"));

// 4. AUTHENTICATION MODAL
const authModal = $("#authModal");
const authForm = $("#authForm");
const authMessage = $("#authMessage");
const authTitle = $("#authTitle");
const authSubtitle = $("#authSubtitle");
const nameField = $("#nameField");
const fullName = $("#fullName");
const email = $("#email");
const password = $("#password");
const authSubmit = $("#authSubmit");
const switchPrompt = $("#switchPrompt");
const switchAuth = $("#switchAuth");

let authMode = "signup";

function openAuth(mode) {
  authMode = mode;
  authModal.classList.remove("hidden");
  authForm.reset();
  authMessage.textContent = "";
  authMessage.classList.remove("success");

  if (mode === "signup") {
    authTitle.textContent = "Create your account";
    authSubtitle.textContent = "Join the GREAT CHAT community.";
    nameField.classList.remove("hidden");
    fullName.required = true;
    password.autocomplete = "new-password";
    authSubmit.textContent = "Create account";
    switchPrompt.textContent = "Already have an account?";
    switchAuth.textContent = "Sign in";
  } else {
    authTitle.textContent = "Welcome back";
    authSubtitle.textContent = "Sign in to continue to GREAT CHAT.";
    nameField.classList.add("hidden");
    fullName.required = false;
    password.autocomplete = "current-password";
    authSubmit.textContent = "Sign in";
    switchPrompt.textContent = "Don't have an account?";
    switchAuth.textContent = "Create account";
  }
}

function closeAuth() {
  authModal.classList.add("hidden");
}

$("#topSignIn").addEventListener("click", () => openAuth("signin"));
$("#topSignUp").addEventListener("click", () => openAuth("signup"));
$("#bannerJoin").addEventListener("click", () => openAuth("signup"));
$("#sidebarJoin").addEventListener("click", () => openAuth("signup"));
$("#closeAuth").addEventListener("click", closeAuth);
$("#settingsSignIn").addEventListener("click", () => openAuth("signin"));

switchAuth.addEventListener("click", () => {
  openAuth(authMode === "signup" ? "signin" : "signup");
});

authModal.addEventListener("click", event => {
  if (event.target === authModal) closeAuth();
});

// 5. UPDATE USER INFORMATION
function updateUser(user) {
  const signedIn = Boolean(user);
  const name =
    user?.user_metadata?.full_name ||
    user?.email?.split("@")[0] ||
    "GREAT CHAT member";

  const initial = name.charAt(0).toUpperCase();

  $("#sidebarName").textContent = signedIn ? name : "Welcome to GREAT CHAT";
  $("#sidebarStatus").textContent = signedIn ? "GREAT CHAT member" : "Your community starts here";
  $("#sidebarAvatar").textContent = initial;
  $("#composerAvatar").textContent = initial;
  $("#topAvatar").textContent = initial;
  $("#profileAvatar").textContent = initial;
  $("#profileName").textContent = signedIn ? name : "Welcome to GREAT CHAT";
  $("#profileEmail").textContent = signedIn ? user.email : "Sign in to view your account details.";

  $("#topSignIn").classList.toggle("hidden", signedIn);
  $("#topSignUp").classList.toggle("hidden", signedIn);
  $("#profileButton").classList.toggle("hidden", !signedIn);
  $("#sideSignOut").classList.toggle("hidden", !signedIn);
  $("#settingsSignIn").classList.toggle("hidden", signedIn);
  $("#settingsSignOut").classList.toggle("hidden", !signedIn);
}

// 6. SIGN UP AND SIGN IN
function setAuthMessage(message, success = false) {
  authMessage.textContent = message;
  authMessage.classList.toggle("success", success);
}

authForm.addEventListener("submit", async event => {
  event.preventDefault();

  if (!supabaseClient) {
    setAuthMessage(
      "Supabase is not connected. Add your Project URL and publishable key at the top of script.js."
    );
    return;
  }

  const userEmail = email.value.trim();
  const userPassword = password.value;

  authSubmit.disabled = true;
  authSubmit.textContent = "Please wait...";
  setAuthMessage("");

  try {
    if (authMode === "signup") {
      const name = fullName.value.trim();

      if (!name) {
        setAuthMessage("Please enter your full name.");
        return;
      }

      const { data, error } = await supabaseClient.auth.signUp({
        email: userEmail,
        password: userPassword,
        options: {
          data: { full_name: name }
        }
      });

      if (error) throw error;

      if (data.session) {
        updateUser(data.user);
        setAuthMessage("Your account has been created!", true);
        setTimeout(closeAuth, 1200);
      } else {
        setAuthMessage(
          "Registration successful! Check your email to confirm your account before signing in.",
          true
        );
      }
    } else {
      const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: userEmail,
        password: userPassword
      });

      if (error) throw error;

      updateUser(data.user);
      setAuthMessage("You are signed in!", true);
      setTimeout(closeAuth, 900);
    }
  } catch (error) {
    setAuthMessage(error.message || "Something went wrong. Please try again.");
  } finally {
    authSubmit.disabled = false;
    authSubmit.textContent =
      authMode === "signup" ? "Create account" : "Sign in";
  }
});

// 7. RESTORE SESSION AND SIGN OUT
async function restoreSession() {
  if (!supabaseClient) return;

  const { data, error } = await supabaseClient.auth.getSession();

  if (!error) {
    updateUser(data.session?.user || null);
  }

  supabaseClient.auth.onAuthStateChange((_event, session) => {
    updateUser(session?.user || null);
  });
}

async function signOut() {
  if (!supabaseClient) {
    showToast("Connect Supabase before signing out.");
    return;
  }

  const { error } = await supabaseClient.auth.signOut();

  if (error) {
    showToast(error.message);
    return;
  }

  updateUser(null);
  showToast("You have signed out.");
}

$("#sideSignOut").addEventListener("click", signOut);
$("#settingsSignOut").addEventListener("click", signOut);

restoreSession();

// 8. MOBILE POST BUTTON AND CREATE POST
const postModal = $("#postModal");

function openPostModal() {
  postModal.classList.remove("hidden");
  $("#postText").focus();
}

function closePostModal() {
  postModal.classList.add("hidden");
}

$("#openPost").addEventListener("click", openPostModal);
$("#photoPost").addEventListener("click", () => {
  showToast("Photo uploads will be added when we connect storage.");
});
$("#mobileCreate").addEventListener("click", openPostModal);
$("#closePost").addEventListener("click", closePostModal);

postModal.addEventListener("click", event => {
  if (event.target === postModal) closePostModal();
});

$("#publishPost").addEventListener("click", () => {
  const text = $("#postText").value.trim();

  if (!text) {
    $("#postMessage").textContent = "Write something before publishing.";
    return;
  }

  const post = document.createElement("article");
  post.className = "post-card card";
  post.dataset.category = "recent";

  const header = document.createElement("div");
  header.className = "post-header";

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = $("#composerAvatar").textContent;

  const author = document.createElement("div");
  author.className = "post-author";

  const authorName = document.createElement("strong");
  authorName.textContent = $("#sidebarName").textContent;

  const time = document.createElement("small");
  time.textContent = "Just now";

  author.append(authorName, time);
  header.append(avatar, author);

  const paragraph = document.createElement("p");
  paragraph.className = "post-text";
  paragraph.textContent = text;

  const actions = document.createElement("div");
  actions.className = "post-actions";
  actions.innerHTML = `
    <button class="post-action like-button"><i data-lucide="heart"></i> Like</button>
    <button class="post-action comment-button"><i data-lucide="message-circle"></i> Comment</button>
    <button class="post-action share-button"><i data-lucide="share-2"></i> Share</button>
  `;

  const stats = document.createElement("div");
  stats.className = "post-stats";
  stats.innerHTML = "<span><i data-lucide='heart'></i> <b class='like-count'>0</b> likes</span><span>0 comments</span>";

  post.append(header, paragraph, stats, actions);
  $("#postList").prepend(post);
  $("#postText").value = "";
  closePostModal();
  refreshIcons();
  showToast("Post added to this preview. Connect a database to share it with everyone.");
});

// 9. LIKE, COMMENT AND SHARE BUTTONS
document.addEventListener("click", event => {
  const like = event.target.closest(".like-button");
  const comment = event.target.closest(".comment-button");
  const share = event.target.closest(".share-button");

  if (like) {
    const post = like.closest(".post-card");
    const count = post.querySelector(".like-count");
    const wasLiked = like.classList.toggle("liked");
    const current = Number(count.textContent);
    count.textContent = wasLiked ? current + 1 : Math.max(0, current - 1);
  }

  if (comment) {
    showToast("Comments will be connected to the database next.");
  }

  if (share) {
    const text = "Check out GREAT CHAT!";
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => showToast("GREAT CHAT link text copied!"))
        .catch(() => showToast("Share GREAT CHAT with your friends."));
    } else {
      showToast("Share GREAT CHAT with your friends.");
    }
  }

  const addFriend = event.target.closest(".friend-button, .add-person");
  if (addFriend) {
    if (!supabaseClient) {
      showToast("Friend requests will work after we build the account database.");
    } else {
      showToast("Friend requests are coming in the next development step.");
    }
  }

  const joinGroup = event.target.closest(".group-button");
  if (joinGroup) {
    showToast("Community membership will be connected next.");
  }
});

// 10. SAMPLE CONVERSATION INTERFACE
$$(".conversation").forEach(button => {
  button.addEventListener("click", () => {
    $$(".conversation").forEach(item => item.classList.remove("active"));
    button.classList.add("active");

    const person = button.dataset.person;
    $("#chatPersonName").textContent = person;
    $("#chatAvatar").textContent = person.charAt(0);
    $("#chatAvatar").className = "avatar avatar-purple";

    $("#chatEmpty").classList.add("hidden");
    $("#chatConversation").classList.remove("hidden");
  });
});

$("#chatForm").addEventListener("submit", event => {
  event.preventDefault();

  const input = $("#chatInput");
  const message = input.value.trim();

  if (!message) return;

  const bubble = document.createElement("div");
  bubble.className = "bubble sent";
  bubble.textContent = message;

  $("#chatMessages").append(bubble);
  input.value = "";

  showToast("This message is only in your preview. Real messaging is not connected yet.");
});

$("#attachButton").addEventListener("click", () => {
  showToast("Photo and file sharing will be added later.");
});

$("#newMessage").addEventListener("click", () => {
  showToast("Search for a registered user when we build the messaging database.");
});

// 11. SEARCH AND FILTERS
$("#chatSearch").addEventListener("input", event => {
  const query = event.target.value.toLowerCase();

  $$(".conversation").forEach(item => {
    item.classList.toggle(
      "hidden",
      !item.dataset.person.toLowerCase().includes(query)
    );
  });
});

$("#globalSearch").addEventListener("keydown", event => {
  if (event.key === "Enter") {
    showView("feed");
    const query = event.target.value.trim();
    showToast(query ? `Search for "${query}" will be added soon.` : "Enter something to search.");
  }
});

$$(".feed-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    $$(".feed-tab").forEach(item => item.classList.remove("active"));
    tab.classList.add("active");

    const filter = tab.dataset.filter;

    $$(".post-card").forEach(post => {
      post.classList.toggle(
        "hidden",
        filter !== "all" && post.dataset.category !== filter
      );
    });
  });
});

// 12. PLACEHOLDER ACTIONS
$("#findFriends").addEventListener("click", () => {
  showToast("Finding registered members will be added next.");
});

$("#createGroup").addEventListener("click", () => {
  showToast("Group creation will be connected next.");
});

// 13. START THE ICONS
refreshIcons();
