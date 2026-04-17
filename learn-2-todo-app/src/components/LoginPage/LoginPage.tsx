import axios from "axios";
import { useNavigate } from "react-router";
import { IconButton } from "../IconButton/IconButton";
import { FaUser } from "react-icons/fa";
import { useAuth } from "../../contexts/AuthContext";
import type { User } from "../../models/user";

export function LoginPage() {
  const navigate = useNavigate();
  const { logIn } = useAuth();

  const onLogInPressed = () => {
    const email = "admin"; //prompt("Enter email") || "";
    const password = "admin"; //prompt("Enter password") || "";

    axios.post("/api/login", { email, password }).then((res) => {
      const user = res.data as User;
      console.log("login", user);
      logIn(user);

      navigate("/home");
    });
  };

  return (
    <div>
      <IconButton onClick={() => onLogInPressed()}>
        <FaUser />
      </IconButton>
    </div>
  );
}

export default LoginPage;
