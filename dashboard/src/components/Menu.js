import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import { useAuth } from "./AuthContext";
import { formatDate, getInitials } from "../auth";

const Menu = () => {
  const { user, logout } = useAuth();
  const [selectedMenu, setSelectedMenu] = useState(0);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const profileRef = useRef(null);

  // Close the profile dropdown when clicking outside it or pressing Escape.
  useEffect(() => {
    if (!isProfileDropdownOpen) return undefined;

    const handleOutsideClick = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileDropdownOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === "Escape") setIsProfileDropdownOpen(false);
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isProfileDropdownOpen]);

  const handleMenuClick = (index) => {
    setSelectedMenu(index);
  };

  const handleProfileClick = () => {
    setIsProfileDropdownOpen((open) => !open);
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
    }
  };

  const menuClass = "menu";
  const activeMenuClass = "menu selected";
  const initials = getInitials(user?.username);

  return (
    <div className="menu-container">
      <img src="logo.png" style={{ width: "50px" }} alt="Zerodha" />
      <div className="menus">
        <ul>
          <li>
            <Link
              style={{ textDecoration: "none" }}
              to="/"
              onClick={() => handleMenuClick(0)}
            >
              <p className={selectedMenu === 0 ? activeMenuClass : menuClass}>
                Dashboard
              </p>
            </Link>
          </li>
          <li>
            <Link
              style={{ textDecoration: "none" }}
              to="/orders"
              onClick={() => handleMenuClick(1)}
            >
              <p className={selectedMenu === 1 ? activeMenuClass : menuClass}>
                Orders
              </p>
            </Link>
          </li>
          <li>
            <Link
              style={{ textDecoration: "none" }}
              to="/holdings"
              onClick={() => handleMenuClick(2)}
            >
              <p className={selectedMenu === 2 ? activeMenuClass : menuClass}>
                Holdings
              </p>
            </Link>
          </li>
          <li>
            <Link
              style={{ textDecoration: "none" }}
              to="/positions"
              onClick={() => handleMenuClick(3)}
            >
              <p className={selectedMenu === 3 ? activeMenuClass : menuClass}>
                Positions
              </p>
            </Link>
          </li>
          <li>
            <Link
              style={{ textDecoration: "none" }}
              to="funds"
              onClick={() => handleMenuClick(4)}
            >
              <p className={selectedMenu === 4 ? activeMenuClass : menuClass}>
                Funds
              </p>
            </Link>
          </li>
          <li>
            <Link
              style={{ textDecoration: "none" }}
              to="/apps"
              onClick={() => handleMenuClick(6)}
            >
              <p className={selectedMenu === 6 ? activeMenuClass : menuClass}>
                Apps
              </p>
            </Link>
          </li>
        </ul>
        <hr />
        <div className="profile-wrapper" ref={profileRef}>
          <div
            className="profile"
            onClick={handleProfileClick}
            role="button"
            tabIndex={0}
            aria-haspopup="menu"
            aria-expanded={isProfileDropdownOpen}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                handleProfileClick();
              }
            }}
          >
            <div className="avatar">{initials}</div>
            <p className="username">{user?.username || "Account"}</p>
          </div>

          {isProfileDropdownOpen ? (
            <div className="profile-dropdown" role="menu">
              <div className="profile-dropdown__header">
                <div className="avatar avatar--lg">{initials}</div>
                <div className="profile-dropdown__identity">
                  <strong>{user?.username || "Account"}</strong>
                  <span>{user?.email || ""}</span>
                </div>
              </div>

              <dl className="profile-dropdown__details">
                <div>
                  <dt>Username</dt>
                  <dd>{user?.username || "—"}</dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd>{user?.email || "—"}</dd>
                </div>
                <div>
                  <dt>Member since</dt>
                  <dd>{formatDate(user?.createdAt)}</dd>
                </div>
              </dl>

              <button
                type="button"
                className="profile-dropdown__logout"
                onClick={handleLogout}
                disabled={loggingOut}
              >
                {loggingOut ? "Logging out..." : "Log out"}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default Menu;
