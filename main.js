import { renderGamesHub } from "./games.js";
import "./style.css";
import { io } from "socket.io-client";

const socket = io("http://localhost:3000");

const app = document.querySelector("#app");

let currentUser = null;
let currentFriend = null;
let friends = [];
let incomingRequests = [];
let currentMessages = [];


// =====================================================
// PROFILE DATA
// =====================================================

function getProfile(uid) {

  const profiles =
    JSON.parse(
      localStorage.getItem("privateChatProfiles") || "{}"
    );

  return profiles[uid] || {
    name: uid,
    bio: "Hey! I'm using Private Chat 💬",
    photo: ""
  };
}


function saveProfile(uid, profile) {

  const profiles =
    JSON.parse(
      localStorage.getItem("privateChatProfiles") || "{}"
    );

  profiles[uid] = profile;

  localStorage.setItem(
    "privateChatProfiles",
    JSON.stringify(profiles)
  );
}


// =====================================================
// AUTH PAGE
// =====================================================

function renderAuth() {

  app.innerHTML = `
    <div class="auth-page">

      <div class="auth-card">

        <div class="logo">💬</div>

        <h1>Private Chat</h1>

        <p class="subtitle">
          Your private space for two
        </p>

        <div class="auth-tabs">

          <button id="loginTab" class="auth-tab active">
            Login
          </button>

          <button id="signupTab" class="auth-tab">
            Sign Up
          </button>

        </div>


        <!-- LOGIN -->

        <div id="loginBox">

          <label>UID</label>

          <input
            id="loginUID"
            placeholder="Enter your UID"
            autocomplete="off"
          >

          <label>Password</label>

          <div class="password-box">

            <input
              id="loginPassword"
              type="password"
              placeholder="Enter your password"
            >

            <button id="showLoginPassword">
              👁️
            </button>

          </div>

          <button id="loginButton" class="primary-button">
            Login
          </button>

          <p id="loginMessage" class="message"></p>

        </div>


        <!-- SIGNUP -->

        <div id="signupBox" class="hidden">

          <label>Create UID</label>

          <input
            id="signupUID"
            placeholder="Example: USER001"
            autocomplete="off"
          >

          <label>Create Password</label>

          <div class="password-box">

            <input
              id="signupPassword"
              type="password"
              placeholder="Minimum 6 characters"
            >

            <button id="showSignupPassword">
              👁️
            </button>

          </div>


          <label>Confirm Password</label>

          <div class="password-box">

            <input
              id="confirmPassword"
              type="password"
              placeholder="Confirm password"
            >

            <button id="showConfirmPassword">
              👁️
            </button>

          </div>


          <button id="signupButton" class="primary-button">
            Create Account
          </button>

          <p id="signupMessage" class="message"></p>

        </div>

      </div>

    </div>
  `;


  // =====================================================
  // TABS
  // =====================================================

  document.querySelector("#loginTab").onclick = () => {

    document.querySelector("#loginTab")
      .classList.add("active");

    document.querySelector("#signupTab")
      .classList.remove("active");

    document.querySelector("#loginBox")
      .classList.remove("hidden");

    document.querySelector("#signupBox")
      .classList.add("hidden");

  };


  document.querySelector("#signupTab").onclick = () => {

    document.querySelector("#signupTab")
      .classList.add("active");

    document.querySelector("#loginTab")
      .classList.remove("active");

    document.querySelector("#signupBox")
      .classList.remove("hidden");

    document.querySelector("#loginBox")
      .classList.add("hidden");

  };


  // =====================================================
  // PASSWORD SHOW
  // =====================================================

  function showPassword(inputId, buttonId) {

    const input =
      document.querySelector(`#${inputId}`);

    const button =
      document.querySelector(`#${buttonId}`);

    if (input.type === "password") {

      input.type = "text";

      button.innerText = "🙈";

    } else {

      input.type = "password";

      button.innerText = "👁️";

    }

  }


  document.querySelector("#showLoginPassword").onclick =
    () =>
      showPassword(
        "loginPassword",
        "showLoginPassword"
      );


  document.querySelector("#showSignupPassword").onclick =
    () =>
      showPassword(
        "signupPassword",
        "showSignupPassword"
      );


  document.querySelector("#showConfirmPassword").onclick =
    () =>
      showPassword(
        "confirmPassword",
        "showConfirmPassword"
      );


  // =====================================================
  // SIGN UP
  // =====================================================

  document.querySelector("#signupButton").onclick =
    async () => {

      const uid =
        document.querySelector("#signupUID")
          .value
          .trim();

      const password =
        document.querySelector("#signupPassword")
          .value;

      const confirm =
        document.querySelector("#confirmPassword")
          .value;

      const message =
        document.querySelector("#signupMessage");


      if (!uid || !password || !confirm) {

        message.innerText =
          "Please fill all fields.";

        message.className =
          "message error";

        return;

      }


      if (password.length < 6) {

        message.innerText =
          "Password must contain at least 6 characters.";

        message.className =
          "message error";

        return;

      }


      if (password !== confirm) {

        message.innerText =
          "Passwords do not match.";

        message.className =
          "message error";

        return;

      }


      try {

        const response =
          await fetch(
            "http://localhost:3000/api/register",
            {
              method: "POST",

              headers: {
                "Content-Type": "application/json"
              },

              body: JSON.stringify({
                uid,
                password
              })

            }
          );


        const data =
          await response.json();


        if (!data.success) {

          message.innerText =
            data.message;

          message.className =
            "message error";

          return;

        }


        // Create default profile
        saveProfile(uid, {
          name: uid,
          bio: "Hey! I'm using Private Chat 💬",
          photo: ""
        });


        message.innerText =
          "Account created successfully!";

        message.className =
          "message success";


        document.querySelector("#signupUID").value = "";

        document.querySelector("#signupPassword").value = "";

        document.querySelector("#confirmPassword").value = "";

      }

      catch (error) {

        message.innerText =
          "Server connection failed.";

        message.className =
          "message error";

      }

    };


  // =====================================================
  // LOGIN
  // =====================================================

  document.querySelector("#loginButton").onclick =
    async () => {

      const uid =
        document.querySelector("#loginUID")
          .value
          .trim();

      const password =
        document.querySelector("#loginPassword")
          .value;

      const message =
        document.querySelector("#loginMessage");


      if (!uid || !password) {

        message.innerText =
          "Enter UID and password.";

        message.className =
          "message error";

        return;

      }


      try {

        const response =
          await fetch(
            "http://localhost:3000/api/login",
            {
              method: "POST",

              headers: {
                "Content-Type": "application/json"
              },

              body: JSON.stringify({
                uid,
                password
              })

            }
          );


        const data =
          await response.json();


        if (!data.success) {

          message.innerText =
            data.message;

          message.className =
            "message error";

          return;

        }


        currentUser =
          data.uid;

        friends =
          Array.isArray(data.friends)
            ? data.friends
            : [];

        incomingRequests =
          Array.isArray(data.requests)
            ? data.requests
            : [];


        // Make sure profile exists
        const profile =
          getProfile(currentUser);

        saveProfile(
          currentUser,
          profile
        );


        socket.emit(
          "user-online",
          currentUser
        );


        renderHome();

      }

      catch (error) {

        message.innerText =
          "Server connection failed.";

        message.className =
          "message error";

      }

    };

}


// =====================================================
// HOME
// =====================================================

function renderHome() {

  const profile =
    getProfile(currentUser);


  app.innerHTML = `

    <div class="app-shell">

      <header class="topbar">

        <div class="brand">

          <div class="brand-icon">
            💬
          </div>

          <div>

            <h2>
              Private Chat
            </h2>

            <span>
              Private • Secure • Simple
            </span>

          </div>

        </div>


        <div class="top-user">

          <button
            id="profileButton"
            class="profile-button"
          >
            👤 Profile
          </button>
          <button
  id="gamesButton"
  class="profile-button"
>
  🎮 Games
</button>


          <div class="avatar">

            ${profile.photo
      ? `<img src="${profile.photo}" alt="Profile">`
      : currentUser.charAt(0).toUpperCase()
    }

          </div>


          <span>
            ${escapeHTML(
      profile.name || currentUser
    )}
          </span>


          <button
            id="logoutButton"
            class="logout-button"
          >
            Logout
          </button>

        </div>

      </header>


      <main class="home-container">


        <!-- WELCOME -->

        <section class="welcome-card">

          <div>

            <div class="eyebrow">
              WELCOME BACK
            </div>

            <h1>
              Hey, ${escapeHTML(
      profile.name || currentUser
    )
    } 👋
            </h1>

            <p>
              Connect with someone and start a private conversation.
            </p>

          </div>

          <div class="welcome-icon">
            💬
          </div>

        </section>


        <!-- ADD FRIEND -->

        <section class="add-card">

          <div class="section-title">

            <div class="section-icon">
              ➕
            </div>

            <div>

              <h2>
                Add Friend
              </h2>

              <p>
                Enter your friend's UID
              </p>

            </div>

          </div>


          <div class="add-row">

            <input
              id="friendUID"
              placeholder="Enter friend's UID"
              autocomplete="off"
            >

            <button
              id="sendRequest"
              class="primary-button"
            >
              Send Request
            </button>

          </div>


          <p
            id="friendMessage"
            class="message"
          ></p>

        </section>


        <!-- REQUESTS -->

        <section class="requests-section">

          <div class="section-heading">

            <div>

              <h2>
                Friend Requests
              </h2>

              <p>
                People who want to connect with you
              </p>

            </div>

            <div
              id="requestCount"
              class="count-badge"
            >
              0
            </div>

          </div>


          <div id="requestsList"></div>

        </section>


        <!-- FRIENDS -->

        <section>

          <div class="section-heading">

            <div>

              <h2>
                Your Friends
              </h2>

              <p>
                Tap a friend to open chat
              </p>

            </div>

          </div>


          <div
            id="friendsList"
            class="friend-grid"
          ></div>

        </section>


      </main>

    </div>

  `;


  // =====================================================
  // PROFILE BUTTON
  // =====================================================

  document.querySelector("#profileButton").onclick =
    () => {

      renderProfile();

    };
  document.querySelector("#gamesButton").onclick =
    () => {

      renderGamesHub({

        app,

        friends,

        getProfile,

        escapeHTML,

        onBack: () => {
          renderHome();
        },

        onGameStart: (game, friend) => {

          console.log("GAME SELECTED:", game);
          console.log("FRIEND:", friend);

          alert(
            `${game.name} selected${friend ? ` with ${friend}` : ""}`
          );

        }

      });

    };


  // =====================================================
  // LOGOUT
  // =====================================================

  document.querySelector("#logoutButton").onclick =
    () => {

      currentUser = null;

      currentFriend = null;

      currentMessages = [];

      renderAuth();

    };


  // =====================================================
  // ADD FRIEND
  // =====================================================

  document.querySelector("#sendRequest").onclick =
    () => {

      const input =
        document.querySelector("#friendUID");

      const uid =
        input.value.trim();

      if (!uid) return;


      socket.emit(
        "send-friend-request",
        {
          fromUID: currentUser,
          toUID: uid
        }
      );


      input.value = "";

    };


  renderFriends();

  renderRequests();

}


// =====================================================
// PROFILE PAGE
// =====================================================

function renderProfile() {

  const profile =
    getProfile(currentUser);


  app.innerHTML = `

    <div class="profile-page">

      <div class="profile-card">

        <button
          id="profileBack"
          class="profile-back"
        >
          ← Back
        </button>


        <div class="profile-header">

          <div class="profile-photo-wrapper">

            ${profile.photo
      ? `
                  <img
                    id="profilePreview"
                    class="profile-photo"
                    src="${profile.photo}"
                    alt="Profile"
                  >
                `
      : `
                  <div
                    id="profilePreview"
                    class="profile-photo profile-placeholder"
                  >
                    ${currentUser
        .charAt(0)
        .toUpperCase()}
                  </div>
                `
    }


            <label
              for="profilePhotoInput"
              class="photo-edit"
            >
              📷
            </label>


            <input
              id="profilePhotoInput"
              type="file"
              accept="image/*"
              hidden
            >

          </div>


          <h1>
            Your Profile
          </h1>

          <p>
            Manage your private profile
          </p>

        </div>


        <div class="profile-form">


          <label>
            UID
          </label>

          <input
            value="${escapeHTML(currentUser)}"
            disabled
          >


          <label>
            Display Name
          </label>

          <input
            id="profileName"
            maxlength="30"
            value="${escapeHTML(profile.name || currentUser)}"
            placeholder="Enter your name"
          >


          <label>
            Bio
          </label>

          <textarea
            id="profileBio"
            maxlength="120"
            placeholder="Write something about yourself..."
          >${escapeHTML(profile.bio || "")}</textarea>


          <div class="profile-counter">
            <span>
              Your UID cannot be changed
            </span>

            <span id="bioCounter">
              ${(profile.bio || "").length}/120
            </span>
          </div>


          <button
            id="saveProfileButton"
            class="primary-button"
          >
            💾 Save Profile
          </button>


          <p
            id="profileMessage"
            class="message"
          ></p>

        </div>

      </div>

    </div>

  `;


  // =====================================================
  // BACK
  // =====================================================

  document.querySelector("#profileBack").onclick =
    () => {

      renderHome();

    };


  // =====================================================
  // PHOTO
  // =====================================================

  document.querySelector("#profilePhotoInput")
    .addEventListener(
      "change",
      event => {

        const file =
          event.target.files[0];

        if (!file) return;


        if (!file.type.startsWith("image/")) {

          alert("Please select an image.");

          return;

        }


        if (file.size > 2 * 1024 * 1024) {

          alert("Image must be smaller than 2MB.");

          return;

        }


        const reader =
          new FileReader();


        reader.onload =
          () => {

            const preview =
              document.querySelector(
                "#profilePreview"
              );


            preview.outerHTML = `
              <img
                id="profilePreview"
                class="profile-photo"
                src="${reader.result}"
                alt="Profile"
              >
            `;

          };


        reader.readAsDataURL(file);

      }
    );


  // =====================================================
  // BIO COUNTER
  // =====================================================

  document.querySelector("#profileBio")
    .addEventListener(
      "input",
      event => {

        document.querySelector(
          "#bioCounter"
        ).innerText =
          `${event.target.value.length}/120`;

      }
    );


  // =====================================================
  // SAVE PROFILE
  // =====================================================

  document.querySelector("#saveProfileButton")
    .onclick =
    () => {

      const name =
        document.querySelector(
          "#profileName"
        ).value.trim();


      const bio =
        document.querySelector(
          "#profileBio"
        ).value.trim();


      const preview =
        document.querySelector(
          "#profilePreview"
        );


      let photo = "";


      if (
        preview &&
        preview.tagName === "IMG"
      ) {

        photo =
          preview.src;

      }


      if (!name) {

        document.querySelector(
          "#profileMessage"
        ).innerText =
          "Display name cannot be empty.";

        document.querySelector(
          "#profileMessage"
        ).className =
          "message error";

        return;

      }


      saveProfile(
        currentUser,
        {
          name,
          bio,
          photo
        }
      );


      document.querySelector(
        "#profileMessage"
      ).innerText =
        "Profile saved successfully!";

      document.querySelector(
        "#profileMessage"
      ).className =
        "message success";

    };

}


// =====================================================
// FRIEND REQUEST EVENTS
// =====================================================

socket.on(
  "friend-request-sent",
  data => {

    const message =
      document.querySelector(
        "#friendMessage"
      );

    if (!message) return;


    message.innerText =
      data.message;

    message.className =
      "message success";

  }
);


socket.on(
  "friend-request-error",
  data => {

    const message =
      document.querySelector(
        "#friendMessage"
      );

    if (!message) return;


    message.innerText =
      data.message;

    message.className =
      "message error";

  }
);


socket.on(
  "new-friend-request",
  request => {

    incomingRequests.push(request);

    renderRequests();

  }
);


socket.on(
  "friend-request-accepted",
  data => {

    if (
      !friends.some(
        friend =>
          friend.toLowerCase() ===
          data.uid.toLowerCase()
      )
    ) {

      friends.push(data.uid);

    }


    renderFriends();

  }
);


socket.on(
  "friend-request-rejected",
  () => {

    console.log(
      "Friend request rejected."
    );

  }
);


// =====================================================
// REQUEST UI
// =====================================================

function renderRequests() {

  const list =
    document.querySelector(
      "#requestsList"
    );

  const count =
    document.querySelector(
      "#requestCount"
    );


  if (!list || !count) return;


  count.innerText =
    incomingRequests.length;


  if (
    incomingRequests.length === 0
  ) {

    list.innerHTML = `
      <div class="empty-friends">

        <div>
          📭
        </div>

        <h3>
          No pending requests
        </h3>

        <p>
          New friend requests will appear here.
        </p>

      </div>
    `;

    return;

  }


  list.innerHTML =
    incomingRequests
      .map(
        request => `

        <div class="request-card">

          <div class="request-user">

            <div class="large-avatar">
              ${request.from
            .charAt(0)
            .toUpperCase()}
            </div>

            <div>

              <strong>
                ${escapeHTML(request.from)}
              </strong>

              <span>
                wants to be your friend
              </span>

            </div>

          </div>


          <div class="request-actions">

            <button
              class="accept-button"
              data-id="${request.id}"
            >
              Accept
            </button>

            <button
              class="reject-button"
              data-id="${request.id}"
            >
              Reject
            </button>

          </div>

        </div>

      `
      )
      .join("");


  document
    .querySelectorAll(".accept-button")
    .forEach(button => {

      button.onclick = () => {

        const id =
          button.dataset.id;


        socket.emit(
          "accept-friend-request",
          {
            requestId: id
          }
        );


        incomingRequests =
          incomingRequests.filter(
            request =>
              request.id !== id
          );


        renderRequests();

      };

    });


  document
    .querySelectorAll(".reject-button")
    .forEach(button => {

      button.onclick = () => {

        const id =
          button.dataset.id;


        socket.emit(
          "reject-friend-request",
          {
            requestId: id
          }
        );


        incomingRequests =
          incomingRequests.filter(
            request =>
              request.id !== id
          );


        renderRequests();

      };

    });

}


// =====================================================
// FRIENDS UI
// =====================================================

function renderFriends() {

  const container =
    document.querySelector(
      "#friendsList"
    );


  if (!container) return;


  if (friends.length === 0) {

    container.innerHTML = `

      <div class="empty-friends">

        <div>
          👥
        </div>

        <h3>
          No friends yet
        </h3>

        <p>
          Add someone using their UID.
        </p>

      </div>

    `;

    return;

  }


  container.innerHTML =
    friends
      .map(
        friend => {

          const profile =
            getProfile(friend);

          return `

            <button
              class="friend-card"
              data-friend="${escapeHTML(friend)}"
            >

              ${profile.photo
              ? `
                    <img
                      class="friend-avatar-image"
                      src="${profile.photo}"
                      alt="Profile"
                    >
                  `
              : `
                    <div class="friend-avatar">
                      ${friend
                .charAt(0)
                .toUpperCase()}
                    </div>
                  `
            }


              <div class="friend-info">

                <strong>
                  ${escapeHTML(
              profile.name || friend
            )}
                </strong>

                <span>
                  ● Online
                </span>

              </div>


              <div class="friend-arrow">
                →
              </div>

            </button>

          `;

        }
      )
      .join("");


  document
    .querySelectorAll(".friend-card")
    .forEach(button => {

      button.onclick = () => {

        currentFriend =
          button.dataset.friend;

        renderChat();

      };

    });

}


// =====================================================
// CHAT
// =====================================================

function renderChat() {

  const friendProfile =
    getProfile(currentFriend);


  app.innerHTML = `

    <div class="chat-page">

      <header class="chat-topbar">

        <button
          id="backButton"
          class="back-button"
        >
          ←
        </button>


        <div class="chat-person">

          ${friendProfile.photo
      ? `
                <img
                  class="chat-avatar chat-avatar-image"
                  src="${friendProfile.photo}"
                  alt="Profile"
                >
              `
      : `
                <div class="chat-avatar">
                  ${currentFriend
        .charAt(0)
        .toUpperCase()}
                </div>
              `
    }


          <div>

            <h2>
              ${escapeHTML(
      friendProfile.name ||
      currentFriend
    )}
            </h2>

            <span>
              ● Connected
            </span>

          </div>

        </div>

      </header>


      <main class="conversation">


        <div
          id="chatMessages"
          class="chat-messages"
        >

          <div class="no-chat">

            <div>
              💬
            </div>

            <h3>
              Start your private conversation
            </h3>

            <p>
              Messages are sent in real-time.
            </p>

          </div>

        </div>


        <div class="composer">

          <button
            id="emojiButton"
            class="round-button"
          >
            😊
          </button>


          <input
            id="chatInput"
            class="chat-input"
            placeholder="Write a message..."
            autocomplete="off"
          >


          <button
            id="sendMessage"
            class="send-message"
          >
            ➤
          </button>

        </div>


        <div
          id="typingStatus"
          class="voice-status"
        ></div>


      </main>

    </div>

  `;


  document.querySelector(
    "#backButton"
  ).onclick =
    () => {

      currentFriend = null;

      renderHome();

    };


  document.querySelector(
    "#sendMessage"
  ).onclick =
    sendMessage;


  document.querySelector(
    "#chatInput"
  )
    .addEventListener(
      "keydown",
      event => {

        if (event.key === "Enter") {

          sendMessage();

        }

      }
    );


  document.querySelector(
    "#emojiButton"
  ).onclick =
    () => {

      const input =
        document.querySelector(
          "#chatInput"
        );

      input.value += " 😊";

      input.focus();

    };


  socket.emit(
    "get-chat-history",
    {
      user1: currentUser,
      user2: currentFriend
    }
  );

}


// =====================================================
// SEND MESSAGE
// =====================================================

function sendMessage() {

  const input =
    document.querySelector(
      "#chatInput"
    );


  if (!input) return;


  const message =
    input.value.trim();


  if (!message) return;


  socket.emit(
    "send-message",
    {
      fromUID: currentUser,
      toUID: currentFriend,
      message
    }
  );


  input.value = "";

}


// =====================================================
// RECEIVE MESSAGE
// =====================================================

socket.on(
  "new-message",
  message => {

    if (!currentFriend) return;


    const isCurrentChat =
      (
        message.from.toLowerCase() ===
        currentFriend.toLowerCase()
      ) ||
      (
        message.to.toLowerCase() ===
        currentFriend.toLowerCase()
      );


    if (!isCurrentChat) return;


    addMessage(message);

  }
);


// =====================================================
// CHAT HISTORY
// =====================================================

socket.on(
  "chat-history",
  history => {

    currentMessages =
      history;


    const container =
      document.querySelector(
        "#chatMessages"
      );


    if (!container) return;


    container.innerHTML = "";


    if (history.length === 0) {

      container.innerHTML = `

        <div class="no-chat">

          <div>
            💬
          </div>

          <h3>
            Start your private conversation
          </h3>

          <p>
            Say hello 👋
          </p>

        </div>

      `;

      return;

    }


    history.forEach(
      message =>
        addMessage(
          message,
          false
        )
    );


    scrollChat();

  }
);


// =====================================================
// ADD MESSAGE
// =====================================================

function addMessage(
  message,
  scroll = true
) {

  const container =
    document.querySelector(
      "#chatMessages"
    );


  if (!container) return;


  const empty =
    container.querySelector(
      ".no-chat"
    );


  if (empty) {

    empty.remove();

  }


  const mine =
    message.from.toLowerCase() ===
    currentUser.toLowerCase();


  const time =
    new Date(message.time)
      .toLocaleTimeString(
        [],
        {
          hour: "2-digit",
          minute: "2-digit"
        }
      );


  const row =
    document.createElement(
      "div"
    );


  row.className =
    `chat-row ${mine
      ? "mine"
      : "theirs"
    }`;


  row.innerHTML = `

    <div class="bubble">

      ${!mine
      ? `
            <span class="bubble-sender">
              ${escapeHTML(message.from)}
            </span>
          `
      : ""
    }


      <p>
        ${escapeHTML(
      message.message
    )}
      </p>


      <span class="bubble-time">
        ${time}
      </span>

    </div>

  `;


  container.appendChild(row);


  if (scroll) {

    scrollChat();

  }

}


// =====================================================
// ESCAPE HTML
// =====================================================

function escapeHTML(text) {

  const div =
    document.createElement(
      "div"
    );

  div.innerText =
    text ?? "";

  return div.innerHTML;

}


// =====================================================
// SCROLL
// =====================================================

function scrollChat() {

  const container =
    document.querySelector(
      "#chatMessages"
    );


  if (!container) return;


  container.scrollTop =
    container.scrollHeight;

}


// =====================================================
// TYPING
// =====================================================

let typingTimer;


document.addEventListener(
  "input",
  event => {

    if (
      event.target.id !==
      "chatInput"
    ) return;


    socket.emit(
      "typing",
      {
        fromUID: currentUser,
        toUID: currentFriend
      }
    );


    clearTimeout(
      typingTimer
    );


    typingTimer =
      setTimeout(
        () => {

          socket.emit(
            "stop-typing",
            {
              fromUID: currentUser,
              toUID: currentFriend
            }
          );

        },
        800
      );

  }
);


socket.on(
  "user-typing",
  data => {

    const status =
      document.querySelector(
        "#typingStatus"
      );


    if (!status) return;


    status.innerText =
      `${data.uid} is typing...`;

  }
);


socket.on(
  "user-stop-typing",
  () => {

    const status =
      document.querySelector(
        "#typingStatus"
      );


    if (!status) return;


    status.innerText = "";

  }
);


// =====================================================
// MESSAGE ERROR
// =====================================================

socket.on(
  "message-error",
  data => {

    alert(
      data.message
    );

  }
);


// =====================================================
// INITIAL
// =====================================================

renderAuth();