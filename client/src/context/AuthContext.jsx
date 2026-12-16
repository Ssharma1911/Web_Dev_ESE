import { useMemo, useState } from "react";
import AuthContext from "./authContextStore";

function getSavedUser() {
  try {
    return JSON.parse(localStorage.getItem("findit_user")) || null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getSavedUser);

  const value = useMemo(() => ({
    user,
    login({ token, user: signedInUser }) {
      localStorage.setItem("findit_token", token);
      localStorage.setItem("findit_user", JSON.stringify(signedInUser));
      setUser(signedInUser);
    },
    logout() {
      localStorage.removeItem("findit_token");
      localStorage.removeItem("findit_user");
      setUser(null);
    },
  }), [user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
