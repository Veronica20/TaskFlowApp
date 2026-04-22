import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import "./Register.css";
import api from "../api/axios";
import {setToken} from "../utils/token";

type RegisterRequest = {
  email: string;
  password: string;
};

type RegisterResponse = {
  token: string;
};

type ErrorResponse = {
  message?: string;
  errors?: string[];
};

function Register() {
  const [fullName, setFullName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [errors, setErrors] = useState<string[]>([]);
  const navigate = useNavigate();

  const handleRegister = async (event: React.FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();

    if (password !== confirmPassword) {
      setErrors(["Passwords do not match."]);
      return;
    }

    setErrors([]);

    try {
      const requestBody: RegisterRequest = {
        email,
        password,
      };

      const res = await api.post<RegisterResponse>(
          "/auth/register",
          requestBody
      );

      setToken(res.data.token);

      // redirect after login
      navigate("/login");
    } catch (error: unknown) {
      if (axios.isAxiosError<ErrorResponse>(error)) {
        const responseErrors = error.response?.data?.errors?.filter(Boolean) ?? [];
        const responseMessage = error.response?.data?.message;

        if (responseErrors.length > 0) {
          setErrors(responseErrors);
          return;
        }

        if (responseMessage) {
          setErrors([responseMessage]);
          return;
        }
      }

      setErrors(["Registration failed. Please try again."]);
      console.error("Register failed", error);
    }
  };

  return (
    <main className="register-page">
      <section className="register-card">
        <div className="register-brand" aria-hidden="true">
          <span className="register-brand-icon" />
          <span className="register-brand-text">TaskFlow</span>
        </div>

        <h1 className="register-title">Register for TaskFlow</h1>

        <form className="register-form" onSubmit={handleRegister}>
          <label className="register-input-row" htmlFor="fullName">
            <span className="register-input-icon">U</span>
            <input
              id="fullName"
              type="text"
              placeholder="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </label>

          <label className="register-input-row" htmlFor="email">
            <span className="register-input-icon">@</span>
            <input
              id="email"
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label className="register-input-row" htmlFor="password">
            <span className="register-input-icon">*</span>
            <input
              id="password"
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>

          <label className="register-input-row" htmlFor="confirmPassword">
            <span className="register-input-icon">*</span>
            <input
              id="confirmPassword"
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </label>

          {errors.length > 0 ? (
            <div className="register-error" role="alert" aria-live="polite">
              {errors.map((message) => (
                <p key={message}>{message}</p>
              ))}
            </div>
          ) : null}

          <button className="register-submit-btn" type="submit">
            Sign Up
          </button>
        </form>

        <p className="register-login-row">
          Already have an account?{" "}
          <Link className="register-login-link" to="/login">
            Login
          </Link>
        </p>
      </section>
    </main>
  );
}

export default Register;
