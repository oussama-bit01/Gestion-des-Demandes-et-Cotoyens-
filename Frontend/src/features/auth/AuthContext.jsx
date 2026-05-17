import { useState, createContext } from "react";
const AuthContext = createContext();

function AuthProvider({ children }) {
  const [userData, setUserData] = useState(
    JSON.parse(localStorage.getItem("user")) || null,
  );
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const login = (user, token) => {
    setUserData(user);
    setToken(token);
    localStorage.setItem("user", JSON.stringify(user));
    localStorage.setItem("token", token);
  };
  const logout = () => {
    setUserData("");
    setToken("");
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  };
  const updateCitizen = (citizen) => {
    const updatedUser = { ...userData, citizen: citizen };
    setUserData(updatedUser);
    localStorage.setItem("user", JSON.stringify(updatedUser));
  };
  return (
    <AuthContext.Provider
      value={{ userData, token, login, logout, updateCitizen }}
    >
      {children}
    </AuthContext.Provider>
  );
}
export { AuthContext, AuthProvider };
