import React, { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

import AuthShell from "../auth/AuthShell";
import PasswordField from "../auth/PasswordField";
import "../auth/Auth.css";
import {
  API_BASE_URL,
  getErrorMessage,
  normalizeEmail,
  validateLogin,
} from "../auth/authUtils";

const EMPTY_FORM = { email: "", password: "" };
const FIELD_ORDER = ["email", "password"];

const Login = () => {
  const navigate = useNavigate();
  const [values, setValues] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const refs = { email: emailRef, password: passwordRef };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    if (errors[name]) {
      setErrors((current) => ({ ...current, [name]: undefined }));
    }
  };

  const handleBlur = (event) => {
    const { name } = event.target;
    const validation = validateLogin(values);
    setErrors((current) => ({ ...current, [name]: validation[name] }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validation = validateLogin(values);
    setErrors(validation);

    const firstInvalid = FIELD_ORDER.find((field) => validation[field]);
    if (firstInvalid) {
      refs[firstInvalid].current?.focus();
      toast.error(validation[firstInvalid]);
      return;
    }

    setLoading(true);
    try {
      const { data } = await axios.post(
        `${API_BASE_URL}/login`,
        { email: normalizeEmail(values.email), password: values.password },
        { withCredentials: true, timeout: 15000 }
      );

      if (data && data.success === false) {
        toast.error(data.message || "Unable to log in. Please try again.");
        return;
      }

      toast.success(data?.message || "Welcome back!");
      setValues(EMPTY_FORM);
      // Show the signed-in details on the frontend before the user continues
      // to the trading dashboard.
      navigate("/loginhome", { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to log in. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      mode="login"
      title="Log in to your account"
      subtitle="Welcome back. Enter your details to continue."
      switchPrompt={
        <>
          Don&apos;t have an account?
          <Link to="/signup">Sign up</Link>
        </>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className={`field${errors.email ? " field--error" : ""}`}>
          <label htmlFor="email">Email address</label>
          <div className="input-wrap">
            <span className="input-icon fa fa-envelope" aria-hidden="true" />
            <input
              ref={emailRef}
              id="email"
              name="email"
              type="email"
              inputMode="email"
              value={values.email}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="you@example.com"
              autoComplete="email"
              disabled={loading}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "email-error" : undefined}
            />
          </div>
          {errors.email ? (
            <p className="field-error" id="email-error" role="alert">
              <i className="fa fa-exclamation-circle" aria-hidden="true" />
              <span>{errors.email}</span>
            </p>
          ) : null}
        </div>

        <PasswordField
          ref={passwordRef}
          id="password"
          name="password"
          label="Password"
          value={values.password}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.password}
          placeholder="Enter your password"
          autoComplete="current-password"
          disabled={loading}
        />

        <button className="auth-submit" type="submit" disabled={loading}>
          {loading ? (
            <>
              <span className="spinner" aria-hidden="true" />
              Logging in...
            </>
          ) : (
            <>
              <i className="fa fa-sign-in" aria-hidden="true" />
              Log in
            </>
          )}
        </button>
      </form>
    </AuthShell>
  );
};

export default Login;
