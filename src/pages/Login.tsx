import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css";
import api from "../api/axios";
import { setToken } from "../utils/token";

type LoginRequest = {
  email: string;
  password: string;
};

type LoginResponse = {
  token: string;
};

type ErrorResponse = {
  message?: string;
  errors?: string[];
};

function getLoginErrors(error: unknown): string[] {
  if (!axios.isAxiosError<ErrorResponse>(error)) {
    return ["Login failed. Please try again."];
  }

  const responseErrors = error.response?.data?.errors?.filter(Boolean) ?? [];
  if (responseErrors.length > 0) {
    return responseErrors;
  }

  const responseMessage = error.response?.data?.message;
  if (responseMessage) {
    return [responseMessage];
  }

  return ["Login failed. Please try again."];
}

function Login() {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [errors, setErrors] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const navigate = useNavigate();

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setErrors([]);
    setIsSubmitting(true);

    try {
      const requestBody: LoginRequest = {
        email: email.trim(),
        password,
      };

      const response = await api.post<LoginResponse>("/auth/login", requestBody);

      setToken(response.data.token);
      navigate("/dashboard");
    } catch (error: unknown) {
      setErrors(getLoginErrors(error));
      console.error("Login failed", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-brand" aria-hidden="true">
          <span className="login-brand-icon" />
          <span className="login-brand-text">TaskFlow</span>
        </div>

        <h1 className="login-title">Login to TaskFlow</h1>

        <form className="login-form" onSubmit={handleLogin}>
          <label className="login-input-row" htmlFor="email">
            <span className="login-input-icon">@</span>
            <input
              id="email"
              type="email"
              placeholder="Email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </label>

          <label className="login-input-row" htmlFor="password">
            <span className="login-input-icon">*</span>
            <input
              id="password"
              type="password"
              placeholder="Password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </label>

          <a className="login-forgot-link" href="#">
            Forgot Password?
          </a>

          {errors.length > 0 ? (
            <div className="login-error" role="alert" aria-live="polite">
              {errors.map((message) => (
                <p key={message}>{message}</p>
              ))}
            </div>
          ) : null}

          <button className="login-submit-btn" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="login-signup-row">
          Don&apos;t have an account?{" "}
          <Link className="login-signup-link" to="/register">
            Sign Up
          </Link>
        </p>
      </section>
    </main>
  );
}

export default Login;
