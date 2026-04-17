import "./App.css";
import { ThemeProvider, useTheme } from "../../contexts/ThemeContext";
import { toast, ToastContainer } from "react-toastify";
import { TodoControls } from "../TodoControls/TodoControls";
import { useLayoutEffect } from "react";
import axios, { AxiosError } from "axios";
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  useNavigate,
} from "react-router";
import { LoginPage } from "../LoginPage/LoginPage";
import { AuthProvider } from "../../contexts/AuthContext";
import HomePage from "../HomePage/HomePage";
import { AppNav } from "../AppNav/AppNav";

function AppLayout() {
  const { theme } = useTheme();
  const navigate = useNavigate();

  useLayoutEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        const r = Promise.reject(error);
        const url = error.config?.url ?? "";

        if (error.response?.status === 401) {
          if (url.endsWith("/api/login") || url.endsWith("/api/me")) {
            return r;
          }

          toast.error("Unauthorized");
          navigate("/login");
        } else {
          toast.error("Unknown error");
        }
        return r;
      }
    );

    return () => {
      axios.interceptors.response.eject(interceptor);
    };
  }, [navigate]);

  // TODO: create separate service for making http
  // requests to backend instead of calling it in component
  // TODO: update css styles for different screen sizes? or maybe support mobile mode
  // TODO: add loading state/ loading spinner
  // TODO: error hanling for axios requests
  
  // TODO: on page refresh - when user logged in - app loads slowly - message ~1000ms or smth like that
/*
Profile data {id: '1', name: 'John Doe', email: 'admin', iat: 1776445061, exp: 1776445961}
axios.js?v=1d180798:1969 [Violation] 'loadend' handler took 188ms
AuthContext.tsx:40 Profile data {id: '1', name: 'John Doe', email: 'admin', iat: 1776445061, exp: 1776445961}
react-dom_client.js?v=1d180798:16 [Violation] 'message' handler took 1565ms
react-dom_client.js?v=1d180798:16 [Violation] 'message' handler took 369ms
*/

  const bgThemeClass = ["bg-image", theme === "light" && "is-inverted"]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <ToastContainer autoClose={2000} hideProgressBar={false} theme={theme} />

      <div className={bgThemeClass}></div>

      <div className="app-container">
        <AppNav />
        <div className="app-body">
          <Outlet />
        </div>
      </div>
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Navigate to="/home" replace />} />
            <Route element={<AppLayout />}>
              <Route path="login" element={<LoginPage />} />
              <Route path="home" element={<HomePage />} />
              <Route path="todos" element={<TodoControls />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;
