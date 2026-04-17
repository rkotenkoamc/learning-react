import axios from "axios";
import {
  createContext,
  useContext,
   useLayoutEffect,
  useState,
} from "react";
import type { User } from "../models/user";

interface AuthContextValue {
  isLoggedIn: boolean;
  user?: User;
  logIn: (user: User) => void;
  logOut: () => void;
}

const AuthContext = createContext<AuthContextValue>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {



  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<User | undefined>(undefined);

  function logOut() {
    setIsLoggedIn(false);
    setUser(undefined);
  }

  function logIn(user: User) {
    setIsLoggedIn(true);
    setUser(user);
  }

  useLayoutEffect(() => {
    axios
      .get("/api/me")
      .then((res) => {
        console.log("Profile data", res.data);
        logIn(res.data as User);
      })
      .catch(() => {
        console.log("Not logged in");
      });
  }, []);

  const value = {
    isLoggedIn,
    user,
    logIn,
    logOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
