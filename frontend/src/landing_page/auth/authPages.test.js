import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";

// Router v7 is ESM-only for its DOM entry, which CRA's Jest resolver cannot load.
// These pages only need Link and useNavigate, so stub them for this suite.
jest.mock("react-router-dom", () => {
  const ReactLib = require("react");
  return {
    Link: ({ to, children, ...rest }) =>
      ReactLib.createElement("a", { href: to, ...rest }, children),
    useNavigate: () => jest.fn(),
  };
});

const Login = require("../login/Login").default;
const Signup = require("../signup/Signup").default;

const renderPage = (page) => render(page);

describe("Login page", () => {
  test("renders the form and a link to signup", () => {
    renderPage(<Login />);
    expect(screen.getByRole("heading", { name: /log in to your account/i })).toBeInTheDocument();
    expect(screen.getByLabelText("Email address")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /sign up/i })).toHaveAttribute("href", "/signup");
  });

  test("shows inline errors for empty submissions", () => {
    renderPage(<Login />);
    fireEvent.click(screen.getByRole("button", { name: /log in/i }));
    expect(screen.getByText("Email address is required.")).toBeInTheDocument();
    expect(screen.getByText("Password is required.")).toBeInTheDocument();
    expect(screen.getByLabelText("Email address")).toHaveAttribute("aria-invalid", "true");
  });

  test("toggles password visibility", () => {
    renderPage(<Login />);
    const password = screen.getByLabelText("Password");
    expect(password).toHaveAttribute("type", "password");
    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(password).toHaveAttribute("type", "text");
    fireEvent.click(screen.getByRole("button", { name: "Hide password" }));
    expect(password).toHaveAttribute("type", "password");
  });
});

describe("Signup page", () => {
  test("renders all fields and a link to login", () => {
    renderPage(<Signup />);
    expect(screen.getByRole("heading", { name: /create your account/i })).toBeInTheDocument();
    expect(screen.getByLabelText("Username")).toBeInTheDocument();
    expect(screen.getByLabelText("Email address")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.getByLabelText("Confirm password")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /log in/i })).toHaveAttribute("href", "/login");
  });

  test("shows password strength as the user types", () => {
    renderPage(<Signup />);
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "Str0ng!Passphrase" },
    });
    expect(screen.getByText(/password strength: strong/i)).toBeInTheDocument();
  });

  test("reports mismatched passwords", () => {
    renderPage(<Signup />);
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "secure123" },
    });
    fireEvent.change(screen.getByLabelText("Confirm password"), {
      target: { value: "different123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /create account/i }));
    expect(screen.getByText("Passwords do not match.")).toBeInTheDocument();
  });
});
