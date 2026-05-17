import { useState, useEffect, useRef } from 'react';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, doc } from 'firebase/firestore';
import { db } from './firebase';

export default function ChatWindow({ currentUser, targetUser }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const endRef = useRef(null);

  // Deterministic conversation ID
  const convId = [currentUser.uid, targetUser.id].sort().join('_');
  const messagesRef = collection(db, 'conversations', convId, 'messages');

  useEffect(() => {
    const q = query(messagesRef, orderBy('timestamp', 'asc'));
    const unsub = onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, [convId]);

  useEffect(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), [messages]);

  const send = async () => {
    if (!text.trim()) return;
    await addDoc(messagesRef, {
      senderId: currentUser.uid,
      text: text.trim(),
      timestamp: serverTimestamp()
    });
    setText('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ padding: '15px', borderBottom: '1px solid #eee', background: '#fff' }}>
        <h3 style={{ margin: 0 }}>{targetUser.name}</h3>
        <small style={{ color: targetUser.status === 'online' ? 'green' : 'gray' }}>
          {targetUser.status === 'online' ? '🟢 Online' : '⚪ Offline'}
        </small>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '15px' }}>
        {messages.map(m => {
          const isMe = m.senderId === currentUser.uid;
          return (
            <div key={m.id} style={{ textAlign: isMe ? 'right' : 'left', marginBottom: '10px' }}>
              <div style={{
                display: 'inline-block', padding: '8px 12px', borderRadius: '15px',
                background: isMe ? '#0084ff' : '#e9ecef', color: isMe ? '#fff' : '#000'
              }}>
                {m.text}
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>

      <div style={{ padding: '10px', borderTop: '1px solid #eee', display: 'flex', gap: '10px' }}>
        <input
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
          placeholder="Type a message..."
          style={{ flex: 1, padding: '10px', borderRadius: '20px', border: '1px solid #ccc' }}
        />
        <button onClick={send} style={{ padding: '10px 20px', borderRadius: '20px', background: '#0084ff', color: '#fff', border: 'none' }}>
          Send
        </button>
      </div>
    </div>
  );
}