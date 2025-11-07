// src/context/AuthContext.jsx
import { createContext, useState, useContext } from "react";

const AuthContext = createContext();

function readStorage(key) {
  // Prefer localStorage, fallback ke sessionStorage
  const ls = localStorage.getItem(key);
  if (ls !== null) return ls;
  const ss = sessionStorage.getItem(key);
  return ss ?? null;
}

export const AuthProvider = ({ children }) => {
  const storedToken = readStorage("token");
  const storedUser = readStorage("user");

  const [token, setToken] = useState(storedToken || "");
  const [user, setUser] = useState(() => {
    try {
      return storedUser ? JSON.parse(storedUser) : null;
    } catch {
      return null;
    }
  });

  const role = user?.akses || ""; // 'admin' | 'super_admin' | 'dosen'

  // login menerima (token, userObj, remember:boolean)
  const login = (tokenValue, userObj, remember = false) => {
    const store = remember ? localStorage : sessionStorage;
    // bersihkan keduanya agar tidak bentrok
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");

    store.setItem("token", tokenValue);
    store.setItem("user", JSON.stringify(userObj));
    setToken(tokenValue);
    setUser(userObj);
  };

  const logout = () => {
    localStorage.clear();
    sessionStorage.clear();
    setToken("");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ token, user, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
