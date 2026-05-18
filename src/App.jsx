import { useState, useEffect } from "react";
import { auth, db, googleProvider } from "./firebase";
import { signInWithPopup, signOut, onAuthStateChanged } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import UserList from "./UserList";
import ChatWindow from "./ChatWindow";

export default function App() {
  const [user, setUser] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [status, setStatus] = useState("offline");
  const [showChat, setShowChat] = useState(false); // Mobile toggle

  const login = () => signInWithPopup(auth, googleProvider);
  const logout = () => signOut(auth);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (u) {
        setUser(u);
        await setDoc(
          doc(db, "users", u.uid),
          {
            name: u.displayName,
            email: u.email,
            photoURL: u.photoURL,
            status: "online",
            lastSeen: serverTimestamp(),
          },
          { merge: true },
        );
      } else {
        setUser(null);
        setSelectedUser(null);
        setShowChat(false);
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!user) return;
    setStatus("online");
    const interval = setInterval(async () => {
      await setDoc(
        doc(db, "users", user.uid),
        {
          status: "online",
          lastSeen: serverTimestamp(),
        },
        { merge: true },
      );
    }, 30000);

    const handleVisibility = () => {
      setStatus(document.hidden ? "away" : "online");
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
      setDoc(
        doc(db, "users", user.uid),
        { status: "offline", lastSeen: serverTimestamp() },
        { merge: true },
      );
    };
  }, [user]);

  if (!user) {
    return (
      <div className="empty-state" style={{ flexDirection: "column" }}>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3v7m0 4h.01" />
        </svg>
        <h2>Welcome to Chat</h2>
        <p>Sign in to start messaging friends</p>
        <button onClick={login} className="google-btn">
          <svg viewBox="0 0 48 48">
            <path
              fill="#EA4335"
              d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
            />
            <path
              fill="#4285F4"
              d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
            />
            <path
              fill="#FBBC05"
              d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
            />
            <path
              fill="#34A853"
              d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
            />
          </svg>
          Sign in with Google
        </button>
      </div>
    );
  }

  return (
    <div className="app-container">
      <div className={`sidebar ${showChat ? "hidden-mobile" : ""}`}>
        <div className="user-profile">
          <div className="user-info">
            <img src={user.photoURL} alt="Me" className="avatar" />
            <div>
              <strong>{user.displayName}</strong>
              <div
                className={`status-badge ${status === "online" ? "online" : "offline"}`}
              >
                {status === "online" ? "🟢 Online" : "⚪ Offline"}
              </div>
            </div>
          </div>
          <button onClick={logout} className="logout-btn" title="Logout">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </button>
        </div>
        <UserList
          currentUserId={user.uid}
          onSelect={(u) => {
            setSelectedUser(u);
            setShowChat(true);
          }}
        />
      </div>

      <div className={`chat-area ${!showChat ? "hidden-mobile" : ""}`}>
        {selectedUser ? (
          <ChatWindow
            currentUser={user}
            targetUser={selectedUser}
            onBack={() => setShowChat(false)}
          />
        ) : (
          <div className="empty-state">
            <div style={{ textAlign: "center" }}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              <h3>Select a conversation</h3>
              <p>Choose someone to start chatting</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
