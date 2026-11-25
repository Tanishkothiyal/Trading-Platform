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
  validateSignup,
} from "../auth/authUtils";

const EMPTY_FORM = {
  username: "",
  email: "",
  password: "",
  confirmPassword: "",
};
const FIELD_ORDER = ["username", "email", "password", "confirmPassword"];

const Signup = () => {
  const navigate = useNavigate();
  const [values, setValues] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const usernameRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmRef = useRef(null);
  const refs = {
    username: usernameRef,
    email: emailRef,
    password: passwordRef,
    confirmPassword: confirmRef,
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    if (errors[name]) {
      setErrors((current) => ({ ...current, [name]: undefined }));
    }
    // Keep the confirmation message in sync when the password changes.
    if (name === "password" && values.confirmPassword) {
      setErrors((current) => ({ ...current, confirmPassword: undefined }));
    }
  };

  const handleBlur = (event) => {
    const { name } = event.target;
    const validation = validateSignup(values);
    setErrors((current) => ({ ...current, [name]: validation[name] }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validation = validateSignup(values);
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
        `${API_BASE_URL}/signup`,
        {
          username: values.username.trim(),
          email: normalizeEmail(values.email),
          password: values.password,
          confirmPassword: values.confirmPassword,
        },
        { withCredentials: true, timeout: 15000 }
      );

      if (data && data.success === false) {
        toast.error(data.message || "Unable to create your account. Please try again.");
        return;
      }

      toast.success(data?.message || "Your account has been created!");
      setValues(EMPTY_FORM);
      navigate("/loginhome", { replace: true });
    } catch (error) {
      toast.error(
        getErrorMessage(error, "Unable to create your account. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      mode="signup"
      title="Create your account"
      subtitle="Start investing in minutes. It's free and takes less than a minute."
      switchPrompt={
        <>
          Already have an account?
          <Link to="/login">Log in</Link>
        </>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className={`field${errors.username ? " field--error" : ""}`}>
          <label htmlFor="username">Username</label>
          <div className="input-wrap">
            <span className="input-icon fa fa-user" aria-hidden="true" />
            <input
              ref={usernameRef}
              id="username"
              name="username"
              type="text"
              value={values.username}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Choose a username"
              autoComplete="username"
              disabled={loading}
              aria-invalid={Boolean(errors.username)}
              aria-describedby={errors.username ? "username-error" : undefined}
            />
          </div>
          {errors.username ? (
            <p className="field-error" id="username-error" role="alert">
              <i className="fa fa-exclamation-circle" aria-hidden="true" />
              <span>{errors.username}</span>
            </p>
          ) : null}
        </div>

        <div className={`field${errors.email ? " field--error" : ""}`}>
          <label htmlFor="signup-email">Email address</label>
          <div className="input-wrap">
            <span className="input-icon fa fa-envelope" aria-hidden="true" />
            <input
              ref={emailRef}
              id="signup-email"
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
              aria-describedby={errors.email ? "signup-email-error" : undefined}
            />
          </div>
          {errors.email ? (
            <p className="field-error" id="signup-email-error" role="alert">
              <i className="fa fa-exclamation-circle" aria-hidden="true" />
              <span>{errors.email}</span>
            </p>
          ) : null}
        </div>

        <PasswordField
          ref={passwordRef}
          id="signup-password"
          name="password"
          label="Password"
          value={values.password}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.password}
          placeholder="At least 8 characters"
          autoComplete="new-password"
          disabled={loading}
          showStrength
        />

        <PasswordField
          ref={confirmRef}
          id="confirm-password"
          name="confirmPassword"
          label="Confirm password"
          value={values.confirmPassword}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.confirmPassword}
          placeholder="Re-enter your password"
          autoComplete="new-password"
          disabled={loading}
        />

        <p className="form-note">
          Use at least 8 characters with a letter and a number to keep your account safe.
        </p>

        <button className="auth-submit" type="submit" disabled={loading}>
          {loading ? (
            <>
              <span className="spinner" aria-hidden="true" />
              Creating account...
            </>
          ) : (
            <>
              <i className="fa fa-user-plus" aria-hidden="true" />
              Create account
            </>
          )}
        </button>
      </form>
    </AuthShell>
  );
};

export default Signup;
