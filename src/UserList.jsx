import { useEffect, useState } from "react";
import { collection, query, onSnapshot } from "firebase/firestore";
import { db } from "./firebase";

export default function UserList({ currentUserId, onSelect }) {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const q = query(collection(db, "users"));
    const unsub = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }))
        .filter((u) => u.id !== currentUserId);
      setUsers(list);
    });
    return unsub;
  }, [currentUserId]);

  return (
    <div className="user-list">
      {users.length === 0 ? (
        <p style={{ textAlign: "center", color: "#9ca3af", padding: "20px 0" }}>
          No other users online
        </p>
      ) : (
        users.map((u) => (
          <div key={u.id} className="user-card" onClick={() => onSelect(u)}>
            <img
              src={u.photoURL || "/default-avatar.png"}
              alt={u.name}
              className="avatar"
            />
            <div className="user-details">
              <h4>{u.name || "Unknown"}</h4>
              <span>
                <span
                  className={`dot ${u.status === "online" ? "online" : "offline"}`}
                ></span>
               s: {u.status === "online" ? "Online" : "Offline"}
              </span>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
