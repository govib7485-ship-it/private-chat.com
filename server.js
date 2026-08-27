const express = require("express");
const http = require("http");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

app.use(cors({
    origin: "*"
}));
app.use(express.json());


// =====================================================
// DATABASE
// =====================================================

const DATA_FILE = path.join(__dirname, "data.json");

function createEmptyDatabase() {
    return {
        users: [],
        friendRequests: [],
        friendships: [],
        messages: []
    };
}


function loadDatabase() {

    if (!fs.existsSync(DATA_FILE)) {

        const data = createEmptyDatabase();

        fs.writeFileSync(
            DATA_FILE,
            JSON.stringify(data, null, 2)
        );

        return data;
    }

    try {

        const raw = fs.readFileSync(
            DATA_FILE,
            "utf8"
        );

        const data = JSON.parse(raw);

        // Old data.json support
        if (!Array.isArray(data.users)) {
            data.users = [];
        }

        if (!Array.isArray(data.friendRequests)) {
            data.friendRequests = [];
        }

        if (!Array.isArray(data.friendships)) {
            data.friendships = [];
        }

        // New permanent chat storage
        if (!Array.isArray(data.messages)) {
            data.messages = [];
        }

        return data;

    } catch (error) {

        console.log(
            "Database file damaged. Creating new database."
        );

        const data = createEmptyDatabase();

        fs.writeFileSync(
            DATA_FILE,
            JSON.stringify(data, null, 2)
        );

        return data;
    }
}


let db = loadDatabase();


function saveDatabase() {

    fs.writeFileSync(
        DATA_FILE,
        JSON.stringify(db, null, 2)
    );

}


// =====================================================
// PASSWORD HASH
// =====================================================

function hashPassword(password) {

    const salt =
        crypto.randomBytes(16).toString("hex");

    const hash =
        crypto.scryptSync(
            password,
            salt,
            64
        ).toString("hex");

    return `${salt}:${hash}`;
}


function verifyPassword(
    password,
    storedPassword
) {

    try {

        const [salt, originalHash] =
            storedPassword.split(":");

        const hash =
            crypto.scryptSync(
                password,
                salt,
                64
            ).toString("hex");

        return crypto.timingSafeEqual(
            Buffer.from(hash, "hex"),
            Buffer.from(originalHash, "hex")
        );

    } catch {

        return false;

    }

}


// =====================================================
// HELPERS
// =====================================================

function normalizeUID(uid) {

    return String(uid || "")
        .trim()
        .toUpperCase();

}


function findUser(uid) {

    const normalized =
        normalizeUID(uid);

    return db.users.find(
        user =>
            user.uid === normalized
    );

}


function getFriends(uid) {

    const normalized =
        normalizeUID(uid);

    const friendUIDs = [];

    db.friendships.forEach(
        friendship => {

            if (
                friendship.user1 === normalized
            ) {

                friendUIDs.push(
                    friendship.user2
                );

            } else if (
                friendship.user2 === normalized
            ) {

                friendUIDs.push(
                    friendship.user1
                );

            }

        }
    );

    return friendUIDs;

}


function getPendingRequests(uid) {

    const normalized =
        normalizeUID(uid);

    return db.friendRequests.filter(
        request =>
            request.to === normalized &&
            request.status === "pending"
    );

}


function areFriends(user1, user2) {

    const a = normalizeUID(user1);
    const b = normalizeUID(user2);

    return db.friendships.some(
        friendship =>
            (
                friendship.user1 === a &&
                friendship.user2 === b
            ) ||
            (
                friendship.user1 === b &&
                friendship.user2 === a
            )
    );

}


// =====================================================
// ONLINE USERS
// =====================================================

const onlineUsers = new Map();


// =====================================================
// TEST ROUTE
// =====================================================

app.get("/", (req, res) => {

    res.json({
        success: true,
        message:
            "Private Chat Server is running 🚀"
    });

});


// =====================================================
// REGISTER
// =====================================================

app.post(
    "/api/register",
    (req, res) => {

        const uid =
            normalizeUID(req.body.uid);

        const password =
            String(req.body.password || "");


        if (!uid || !password) {

            return res.json({
                success: false,
                message:
                    "UID and password are required."
            });

        }


        if (uid.length < 3) {

            return res.json({
                success: false,
                message:
                    "UID must contain at least 3 characters."
            });

        }


        if (password.length < 6) {

            return res.json({
                success: false,
                message:
                    "Password must contain at least 6 characters."
            });

        }


        if (findUser(uid)) {

            return res.json({
                success: false,
                message:
                    "This UID is already registered."
            });

        }


        const newUser = {

            uid,

            password:
                hashPassword(password),

            createdAt:
                new Date().toISOString()

        };


        db.users.push(newUser);

        saveDatabase();


        console.log(
            `New account created: ${uid}`
        );


        return res.json({

            success: true,

            message:
                "Account created successfully.",

            uid,

            friends: [],

            requests: []

        });

    }
);


// =====================================================
// LOGIN
// =====================================================

app.post(
    "/api/login",
    (req, res) => {

        const uid =
            normalizeUID(req.body.uid);

        const password =
            String(req.body.password || "");


        const user =
            findUser(uid);


        if (!user) {

            return res.json({

                success: false,

                message:
                    "UID not found."

            });

        }


        if (
            !verifyPassword(
                password,
                user.password
            )
        ) {

            return res.json({

                success: false,

                message:
                    "Incorrect password."

            });

        }


        const friends =
            getFriends(uid);

        const requests =
            getPendingRequests(uid);


        console.log(
            `Login successful: ${uid}`
        );


        return res.json({

            success: true,

            message:
                "Login successful.",

            uid,

            friends,

            requests

        });

    }
);


// =====================================================
// SOCKET CONNECTION
// =====================================================

io.on(
    "connection",
    socket => {

        console.log(
            "Socket connected:",
            socket.id
        );


        // =================================================
        // USER ONLINE
        // =================================================

        socket.on(
            "user-online",
            uid => {

                const user =
                    normalizeUID(uid);

                if (!findUser(user)) return;


                onlineUsers.set(
                    user,
                    socket.id
                );


                socket.emit(
                    "friends-list",
                    getFriends(user)
                );


                socket.emit(
                    "friend-requests-list",
                    getPendingRequests(user)
                );


                console.log(
                    `${user} is online`
                );

            }
        );


        // =================================================
        // SEND FRIEND REQUEST
        // =================================================

        socket.on(
            "send-friend-request",
            data => {

                const from =
                    normalizeUID(data.fromUID);

                const to =
                    normalizeUID(data.toUID);


                if (!from || !to) {

                    return socket.emit(
                        "friend-request-error",
                        {
                            message:
                                "Invalid UID."
                        }
                    );

                }


                if (from === to) {

                    return socket.emit(
                        "friend-request-error",
                        {
                            message:
                                "You cannot add yourself."
                        }
                    );

                }


                if (!findUser(from)) {

                    return socket.emit(
                        "friend-request-error",
                        {
                            message:
                                "Your account was not found."
                        }
                    );

                }


                if (!findUser(to)) {

                    return socket.emit(
                        "friend-request-error",
                        {
                            message:
                                "That UID does not exist."
                        }
                    );

                }


                if (areFriends(from, to)) {

                    return socket.emit(
                        "friend-request-error",
                        {
                            message:
                                "You are already friends."
                        }
                    );

                }


                const existingRequest =
                    db.friendRequests.find(
                        request =>
                            request.status === "pending" &&
                            (
                                (
                                    request.from === from &&
                                    request.to === to
                                ) ||
                                (
                                    request.from === to &&
                                    request.to === from
                                )
                            )
                    );


                if (existingRequest) {

                    return socket.emit(
                        "friend-request-error",
                        {
                            message:
                                "Friend request already exists."
                        }
                    );

                }


                const request = {

                    id:
                        crypto.randomUUID(),

                    from,

                    to,

                    status:
                        "pending",

                    createdAt:
                        new Date().toISOString()

                };


                db.friendRequests.push(request);

                saveDatabase();


                socket.emit(
                    "friend-request-sent",
                    {
                        message:
                            `Friend request sent to ${to}.`
                    }
                );


                const targetSocket =
                    onlineUsers.get(to);


                if (targetSocket) {

                    io.to(targetSocket).emit(
                        "new-friend-request",
                        request
                    );

                }

            }
        );


        // =================================================
        // ACCEPT FRIEND REQUEST
        // =================================================

        socket.on(
            "accept-friend-request",
            data => {

                const request =
                    db.friendRequests.find(
                        item =>
                            item.id === data.requestId
                    );


                if (!request) return;


                request.status =
                    "accepted";


                if (
                    !areFriends(
                        request.from,
                        request.to
                    )
                ) {

                    db.friendships.push({

                        user1:
                            request.from,

                        user2:
                            request.to,

                        createdAt:
                            new Date().toISOString()

                    });

                }


                saveDatabase();


                socket.emit(
                    "friend-request-accepted",
                    {
                        uid:
                            request.from
                    }
                );


                const senderSocket =
                    onlineUsers.get(
                        request.from
                    );


                if (senderSocket) {

                    io.to(senderSocket).emit(
                        "friend-request-accepted",
                        {
                            uid:
                                request.to
                        }
                    );

                }

            }
        );


        // =================================================
        // REJECT FRIEND REQUEST
        // =================================================

        socket.on(
            "reject-friend-request",
            data => {

                const request =
                    db.friendRequests.find(
                        item =>
                            item.id === data.requestId
                    );


                if (!request) return;


                request.status =
                    "rejected";


                saveDatabase();


                const senderSocket =
                    onlineUsers.get(
                        request.from
                    );


                if (senderSocket) {

                    io.to(senderSocket).emit(
                        "friend-request-rejected",
                        {
                            uid:
                                request.to
                        }
                    );

                }

            }
        );


        // =================================================
        // GET CHAT HISTORY
        // =================================================

        socket.on(
            "get-chat-history",
            data => {

                const user1 =
                    normalizeUID(data.user1);

                const user2 =
                    normalizeUID(data.user2);


                if (
                    !user1 ||
                    !user2
                ) {

                    return socket.emit(
                        "chat-history",
                        []
                    );

                }


                if (!areFriends(user1, user2)) {

                    return socket.emit(
                        "chat-history",
                        []
                    );

                }


                const history =
                    db.messages.filter(
                        message =>
                            (
                                message.from === user1 &&
                                message.to === user2
                            ) ||
                            (
                                message.from === user2 &&
                                message.to === user1
                            )
                    );


                socket.emit(
                    "chat-history",
                    history
                );

            }
        );


        // =================================================
        // SEND MESSAGE
        // =================================================

        socket.on(
            "send-message",
            data => {

                const from =
                    normalizeUID(data.fromUID);

                const to =
                    normalizeUID(data.toUID);

                const message =
                    String(data.message || "")
                        .trim();


                if (
                    !from ||
                    !to ||
                    !message
                ) return;


                if (!findUser(from)) {

                    return socket.emit(
                        "message-error",
                        {
                            message:
                                "Sender account not found."
                        }
                    );

                }


                if (!findUser(to)) {

                    return socket.emit(
                        "message-error",
                        {
                            message:
                                "Receiver account not found."
                        }
                    );

                }


                if (!areFriends(from, to)) {

                    return socket.emit(
                        "message-error",
                        {
                            message:
                                "You can only chat with friends."
                        }
                    );

                }


                const newMessage = {

                    id:
                        crypto.randomUUID(),

                    from,

                    to,

                    message,

                    time:
                        new Date().toISOString()

                };


                // IMPORTANT:
                // Save message permanently

                db.messages.push(
                    newMessage
                );

                saveDatabase();


                // Receiver

                const receiverSocket =
                    onlineUsers.get(to);


                if (receiverSocket) {

                    io.to(receiverSocket).emit(
                        "new-message",
                        newMessage
                    );

                }


                // Sender

                socket.emit(
                    "new-message",
                    newMessage
                );

            }
        );


        // =================================================
        // TYPING
        // =================================================

        socket.on(
            "typing",
            data => {

                const target =
                    onlineUsers.get(
                        normalizeUID(data.toUID)
                    );


                if (target) {

                    io.to(target).emit(
                        "user-typing",
                        {
                            uid:
                                normalizeUID(
                                    data.fromUID
                                )
                        }
                    );

                }

            }
        );


        socket.on(
            "stop-typing",
            data => {

                const target =
                    onlineUsers.get(
                        normalizeUID(data.toUID)
                    );


                if (target) {

                    io.to(target).emit(
                        "user-stop-typing"
                    );

                }

            }
        );


        // =================================================
        // DISCONNECT
        // =================================================

        socket.on(
            "disconnect",
            () => {

                for (
                    const [uid, socketId]
                    of onlineUsers
                ) {

                    if (
                        socketId === socket.id
                    ) {

                        onlineUsers.delete(uid);

                        console.log(
                            `${uid} went offline`
                        );

                        break;

                    }

                }

            }
        );

    }
);


// =====================================================
// START SERVER
// =====================================================

const PORT = process.env.PORT || 3000;

server.listen(
    PORT,
    () => {

        console.log(`
=================================
   PRIVATE CHAT SERVER 🚀
=================================

Server running on:
http://localhost:${PORT}

Database:
${DATA_FILE}

Accounts:
PERMANENT ✅

Friends:
PERMANENT ✅

Friend Requests:
PERMANENT ✅

Chat:
PERMANENT ✅

=================================
`);

    }
);