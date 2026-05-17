import { useEffect, useState } from 'react';
import { collection, query, onSnapshot } from 'firebase/firestore';
import { db } from './firebase';

export default function UserList({ currentUserId, onSelect }) {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const q = query(collection(db, 'users'));
    const unsub = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(u => u.id !== currentUserId);
      setUsers(list);
    });
    return unsub;
  }, [currentUserId]);

  return (
    <div>
      {users.map(u => (
        <div
          key={u.id}
          onClick={() => onSelect(u)}
          style={{
            padding: '10px', margin: '5px 0', background: '#fafafa',
            borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px'
          }}
        >
          <img src={u.photoURL} alt="avatar" style={{ width: 32, height: 32, borderRadius: '50%' }} />
          <div>
            <div>{u.name}</div>
            <small style={{ color: u.status === 'online' ? 'green' : 'gray' }}>
              {u.status === 'online' ? '🟢 Online' : '⚪ Offline'}
            </small>
          </div>
        </div>
      ))}
    </div>
  );
}