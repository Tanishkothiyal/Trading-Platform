import React, { forwardRef, useState } from "react";
import { getPasswordStrength } from "./authUtils";

const PasswordField = forwardRef(function PasswordField(
  {
    id,
    name,
    label,
    value,
    onChange,
    onBlur,
    error,
    placeholder = "Enter your password",
    autoComplete = "current-password",
    disabled = false,
    showStrength = false,
  },
  ref
) {
  const [visible, setVisible] = useState(false);
  const strength = showStrength ? getPasswordStrength(value) : null;
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  return (
    <div className={`field${error ? " field--error" : ""}`}>
      <label htmlFor={id}>{label}</label>
      <div className="input-wrap">
        <span className="input-icon fa fa-lock" aria-hidden="true" />
        <input
          ref={ref}
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={
            [showStrength && value ? hintId : null, error ? errorId : null]
              .filter(Boolean)
              .join(" ") || undefined
          }
        />
        <button
          type="button"
          className="password-toggle"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          title={visible ? "Hide password" : "Show password"}
        >
          <i className={visible ? "fa fa-eye-slash" : "fa fa-eye"} aria-hidden="true" />
        </button>
      </div>

      {showStrength && value ? (
        <div className={`strength strength--${strength.tone}`} id={hintId} aria-live="polite">
          <div className="strength__bars" aria-hidden="true">
            {[1, 2, 3, 4].map((bar) => (
              <span key={bar} className={bar <= strength.score ? "is-filled" : ""} />
            ))}
          </div>
          <span className="strength__label">Password strength: {strength.label}</span>
        </div>
      ) : null}

      {error ? (
        <p className="field-error" id={errorId} role="alert">
          <i className="fa fa-exclamation-circle" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
});

export default PasswordField;
