import axios from "axios";
import { CiLogout, CiLogin } from "react-icons/ci";
import { FaTasks } from "react-icons/fa";
import { IoSunny, IoMoon } from "react-icons/io5";
import { useNavigate } from "react-router";
import { useAuth } from "../../contexts/AuthContext";
import { useTheme } from "../../contexts/ThemeContext";
import { IconButton } from "../IconButton/IconButton";
import "./AppNav.css";

export function AppNav() {
  const { theme, toggleTheme } = useTheme();
  const { isLoggedIn, logOut, user } = useAuth();
  const navigate = useNavigate();

  function onLogOutPressed() {
    axios.post("/api/logout").then(() => {
      navigate("/home");
      logOut();
    });
  }

  return (
    <div className="nav-container">
      <h1 className="app-name" onClick={() => navigate("/home")}>
        TODO
      </h1>

      {isLoggedIn && <span>Signed-in as {user?.name}!</span>}

      <div className="buttons">
        {isLoggedIn && (
          <IconButton onClick={() => navigate("/todos")}>
            <FaTasks />
          </IconButton>
        )}
        <IconButton onClick={toggleTheme}>
          {theme === "light" ? <IoSunny /> : <IoMoon />}
        </IconButton>
        {isLoggedIn && (
          <IconButton onClick={onLogOutPressed}>
            <CiLogout />
          </IconButton>
        )}
        {!isLoggedIn && (
          <IconButton onClick={() => navigate("/login")}>
            <CiLogin />
          </IconButton>
        )}
      </div>
    </div>
  );
}
