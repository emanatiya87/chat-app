import { useState, useEffect, useRef } from "react";
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebase";

export default function ChatWindow({ currentUser, targetUser, onBack }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const endRef = useRef(null);

  const convId = [currentUser.uid, targetUser.id].sort().join("_");
  const messagesRef = collection(db, "conversations", convId, "messages");

  useEffect(() => {
  // تأكد إن الـ targetUser موجود قبل ما تبني الـ query
  if (!targetUser?.id) return;

  const convId = [currentUser.uid, targetUser.id].sort().join('_');
  const messagesRef = collection(db, 'conversations', convId, 'messages');
  const q = query(messagesRef, orderBy('timestamp', 'asc'));

  const unsub = onSnapshot(
    q,
    // ✅ onNext: نجاح
    (snapshot) => {
      setMessages(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    },
    // ✅ onError: يمسك الخطأ الحقيقي من فايربيس ويمنع الكراش
    (error) => {
      console.warn("🔍 Firestore Query Issue:", error.code, error.message);
      
      // 🛡️ Fallback آمن: لو الـ Index مش جاهز، نجيب الداتا بدون ترتيب ونرتبها محلياً
      const qFallback = query(messagesRef);
      onSnapshot(qFallback, (snap) => {
        const localMsgs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        setMessages(
          localMsgs.sort((a, b) => (a.timestamp?.toMillis() || 0) - (b.timestamp?.toMillis() || 0))
        );
      });
    }
  );

  return unsub;
}, [currentUser.uid, targetUser?.id]); //Dependencies واضحة وآمنة

  useEffect(
    () => endRef.current?.scrollIntoView({ behavior: "smooth" }),
    [messages],
  );

  const send = async () => {
    if (!text.trim()) return;
    await addDoc(messagesRef, {
      senderId: currentUser.uid,
      text: text.trim(),
      timestamp: serverTimestamp(),
    });
    setText("");
  };

  return (
    <>
      <div className="chat-header">
        <button className="back-btn" onClick={onBack} aria-label="Back">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <img
          src={targetUser.photoURL}
          alt={targetUser.name}
          className="avatar"
        />
        <div className="header-info">
          <h3>{targetUser.name}</h3>
          <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span
              className={`dot ${targetUser.status === "online" ? "online" : "offline"}`}
            ></span>
            {targetUser.status === "online" ? "Online" : "Offline"}
          </span>
        </div>
      </div>

      <div className="messages-container">
        {messages.map((m) => {
          const isMe = m.senderId === currentUser.uid;
          const time = m.timestamp
            ? new Date(m.timestamp.toDate()).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })
            : "";
          return (
            <div key={m.id} className={`message ${isMe ? "me" : "them"}`}>
              <div>
                <div className="bubble">{m.text}</div>
                <div className="timestamp">{time}</div>
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>

      <div className="chat-input">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Type a message..."
        />
        <button className="send-btn" onClick={send} disabled={!text.trim()}>
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </div>
    </>
  );
}
