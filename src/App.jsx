import { useState, useEffect } from 'react';
import { auth, db, googleProvider } from './firebase';
import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import { doc, setDoc, serverTimestamp, onSnapshot } from 'firebase/firestore';
import UserList from './UserList';
import ChatWindow from './ChatWindow';

export default function App() {
  const [user, setUser] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [status, setStatus] = useState('offline');

  // Login / Logout
  const login = () => signInWithPopup(auth, googleProvider);
  const logout = () => signOut(auth);

  // Auth state + Sync user to Firestore
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (u) {
        setUser(u);
        await setDoc(doc(db, 'users', u.uid), {
          name: u.displayName,
          email: u.email,
          photoURL: u.photoURL,
          status: 'online',
          lastSeen: serverTimestamp()
        }, { merge: true });
      } else {
        setUser(null);
        setSelectedUser(null);
      }
    });
    return unsub;
  }, []);

  // Presence heartbeat
  useEffect(() => {
    if (!user) return;
    setStatus('online');
    const interval = setInterval(async () => {
      await setDoc(doc(db, 'users', user.uid), {
        status: 'online',
        lastSeen: serverTimestamp()
      }, { merge: true });
    }, 30000);

    const handleVisibility = () => {
      if (document.hidden) {
        setStatus('away');
      } else {
        setStatus('online');
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
      setDoc(doc(db, 'users', user.uid), { status: 'offline', lastSeen: serverTimestamp() }, { merge: true });
    };
  }, [user]);

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <div style={{ width: '280px', borderRight: '1px solid #ccc', padding: '10px' }}>
        {user ? (
          <>
            <div style={{ padding: '10px', background: '#f0f0f0', marginBottom: '10px', borderRadius: '8px' }}>
              <strong>{user.displayName}</strong> ({status})
              <br />
              <button onClick={logout} style={{ marginTop: '5px' }}>Logout</button>
            </div>
            <UserList currentUserId={user.uid} onSelect={setSelectedUser} />
          </>
        ) : (
          <button onClick={login} style={{ padding: '10px', width: '100%' }}>🔐 Sign in with Google</button>
        )}
      </div>
      <div style={{ flex: 1 }}>
        {selectedUser && user ? (
          <ChatWindow currentUser={user} targetUser={selectedUser} />
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#888' }}>
            Select a user to start chatting
          </div>
        )}
      </div>
    </div>
  );
}