import { useState, useEffect, useRef, useMemo } from "react";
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
  const [sending, setSending] = useState(false); // لمنع الضغط المتكرر
  const endRef = useRef(null);

  // 🔑 1. حساب آمن للـ convId و messagesRef باستخدام useMemo
  // ده بيضمن إنهم بيتحسبوا مرة واحدة، وبشروط، ومتاحين لـ send و onSnapshot بنفس القيمة
  const { convId, messagesRef } = useMemo(() => {
    if (!currentUser?.uid || !targetUser?.id) {
      return { convId: null, messagesRef: null };
    }
    const id = [currentUser.uid, targetUser.id].sort().join("_");
    return {
      convId: id,
      messagesRef: collection(db, "conversations", id, "messages"),
    };
  }, [currentUser?.uid, targetUser?.id]);

  // 📥 2. Listener للرسائل (مع حماية من الـ null)
  useEffect(() => {
    if (!messagesRef) return; // لو مفيش محادثة، اوقف

    const q = query(messagesRef, orderBy("timestamp", "asc"));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        setMessages(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      (error) => {
        console.warn("⚠️ Listener Error:", error.code, error.message);
        // Fallback: لو الـ Index ناقص، نجيب الداتا ونرتبها محلياً
        if (error.code === "failed-precondition") {
          const qFallback = query(messagesRef);
          onSnapshot(qFallback, (snap) => {
            const localMsgs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            setMessages(
              localMsgs.sort(
                (a, b) => (a.timestamp?.toMillis() || 0) - (b.timestamp?.toMillis() || 0)
              )
            );
          });
        }
      }
    );
    return unsub;
  }, [messagesRef]); // الاعتماد على messagesRef يضمن إعادة التشغيل لو تغيرت

  // 📜 Auto-scroll
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // 📤 3. دالة الإرسال (مع Error Handling و Validation)
  const send = async () => {
    if (!text.trim() || !messagesRef || sending) return;
    
    setSending(true);
    try {
      await addDoc(messagesRef, {
        senderId: currentUser.uid,
        text: text.trim(),
        timestamp: serverTimestamp(),
      });
      setText("");
    } catch (err) {
      console.error("❌ Failed to send:", err);
      alert("فشل الإرسال: تأكد من اتصال الإنترنت أو صلاحيات Firestore");
    } finally {
      setSending(false);
    }
  };

  // 🛡️ حماية: لو مفيش محادثة، اعرض رسالة انتظار
  if (!messagesRef) {
    return (
      <div className="empty-state" style={{display:'flex',alignItems:'center',justifyContent:'center',height:'100%'}}>
        <p>جاري تحضير المحادثة...</p>
      </div>
    );
  }

  return (
    <>
      <div className="chat-header">
        <button className="back-btn" onClick={onBack} aria-label="Back">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <img src={targetUser.photoURL} alt={targetUser.name} className="avatar" />
        <div className="header-info">
          <h3>{targetUser.name}</h3>
          <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span className={`dot ${targetUser.status === "online" ? "online" : "offline"}`}></span>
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
          disabled={sending}
        />
        <button className="send-btn" onClick={send} disabled={!text.trim() || sending}>
          {sending ? (
            <span style={{display:'inline-block',width:20,height:20,border:'2px solid #fff',borderTopColor:'transparent',borderRadius:'50%',animation:'spin 1s linear infinite'}}></span>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          )}
        </button>
      </div>
      
      <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
    </>
  );
}
