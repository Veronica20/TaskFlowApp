import { useState } from "react";
import axios from "axios";
import api from "../api/axios";
import { setToken } from "../utils/token";
import { useNavigate } from "react-router-dom";
import "./Login.css";

// 🔹 Define request/response types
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

function Login() {
    const [email, setEmail] = useState<string>("");
    const [password, setPassword] = useState<string>("");
    const [errors, setErrors] = useState<string[]>([]);
    const navigate = useNavigate();

    const handleLogin = async (event: React.FormEvent<HTMLFormElement>): Promise<void> => {
        event.preventDefault();
        setErrors([]);

        try {
            const requestBody: LoginRequest = {
                email,
                password,
            };

            const res = await api.post<LoginResponse>(
                "/auth/login",
                requestBody
            );

            setToken(res.data.token);

            // redirect after login
            navigate("/dashboard");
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

            setErrors(["Login failed. Please try again."]);
            console.error("Login failed", error);
        }
    };

    return (
        <main className="login-page">
            <section className="login-card">
                <div className="login-brand" aria-hidden="true">
                    <span className="login-brand-icon"/>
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
                            onChange={(e) => setEmail(e.target.value)}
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
                            onChange={(e) => setPassword(e.target.value)}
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

                    <button className="login-submit-btn" type="submit">
                        Login
                    </button>
                </form>

                <p className="login-signup-row">
                    Don&apos;t have an account?{" "}
                    <a className="login-signup-link" href="/register">
                        Sign Up
                    </a>
                </p>
            </section>
        </main>
    );
}

export default Login;
