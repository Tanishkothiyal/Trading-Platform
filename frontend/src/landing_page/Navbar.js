import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

import useCurrentUser from './auth/useCurrentUser';

const navLinkClass = ({ isActive }) => `nav-link${isActive ? ' active' : ''}`;

const getInitials = (username = '') => {
    const name = String(username || '').trim();
    if (!name) return 'Z';
    const parts = name.split(/[\s._-]+/).filter(Boolean);
    if (parts.length >= 2) {
        return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
};

function Navbar() {
    const navigate = useNavigate();
    const { user, loading, logout } = useCurrentUser();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);
    const userMenuRef = useRef(null);

    // Close the account dropdown when clicking anywhere outside it.
    useEffect(() => {
        if (!isMenuOpen) return undefined;

        const handleOutsideClick = (event) => {
            if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
                setIsMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', handleOutsideClick);
        return () => document.removeEventListener('mousedown', handleOutsideClick);
    }, [isMenuOpen]);

    const handleLogout = async () => {
        setLoggingOut(true);
        try {
            await logout();
            toast.success('You have been logged out.');
            setIsMenuOpen(false);
            navigate('/');
        } catch (error) {
            toast.error('Unable to log out. Please try again.');
        } finally {
            setLoggingOut(false);
        }
    };

    return (
        <nav className="navbar navbar-expand-lg navbar-light bg-white border p-3">
            <div className="container">
                <Link className="navbar-brand" to="/">
                    <img src='images/logo.svg' alt='Zerodha logo' style={{ width: "25%" }} />
                </Link>
                <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarSupportedContent" aria-controls="navbarSupportedContent" aria-expanded="false" aria-label="Toggle navigation">
                    <span className="navbar-toggler-icon"></span>
                </button>
                <div className="collapse navbar-collapse" id="navbarSupportedContent">
                    <ul className="navbar-nav me-auto mb-2 mb-lg-0">
                        {!loading && !user ? (
                            <>
                                <li className="nav-item">
                                    <NavLink className={navLinkClass} to="/login">Login</NavLink>
                                </li>
                                <li className="nav-item">
                                    <NavLink className={navLinkClass} to="/signup">Signup</NavLink>
                                </li>
                            </>
                        ) : null}
                        <li className="nav-item">
                            <NavLink className={navLinkClass} to="/about">About</NavLink>
                        </li>
                        <li className="nav-item">
                            <NavLink className={navLinkClass} to="/product">Products</NavLink>
                        </li>
                        <li className="nav-item">
                            <NavLink className={navLinkClass} to="/pricing">Pricing</NavLink>
                        </li>
                        <li className="nav-item">
                            <NavLink className={navLinkClass} to="/support">Support</NavLink>
                        </li>

                        {user ? (
                            <li className="nav-item navbar-user" ref={userMenuRef}>
                                <button
                                    type="button"
                                    className="navbar-user__trigger"
                                    onClick={() => setIsMenuOpen((open) => !open)}
                                    aria-haspopup="menu"
                                    aria-expanded={isMenuOpen}
                                >
                                    <span className="navbar-user__avatar" aria-hidden="true">
                                        {getInitials(user.username)}
                                    </span>
                                    <span className="navbar-user__name">{user.username}</span>
                                    <i
                                        className={`fa fa-chevron-${isMenuOpen ? 'up' : 'down'}`}
                                        aria-hidden="true"
                                    />
                                </button>

                                {isMenuOpen ? (
                                    <div className="navbar-user__menu" role="menu">
                                        <div className="navbar-user__meta">
                                            <span className="navbar-user__label">Signed in as</span>
                                            <strong>{user.username}</strong>
                                            <span className="navbar-user__email">{user.email}</span>
                                        </div>
                                        <Link
                                            to="/loginhome"
                                            className="navbar-user__item"
                                            role="menuitem"
                                            onClick={() => setIsMenuOpen(false)}
                                        >
                                            <i className="fa fa-user" aria-hidden="true" />
                                            <span>My account</span>
                                        </Link>
                                        <button
                                            type="button"
                                            className="navbar-user__item navbar-user__item--danger"
                                            role="menuitem"
                                            onClick={handleLogout}
                                            disabled={loggingOut}
                                        >
                                            <i className="fa fa-sign-out" aria-hidden="true" />
                                            <span>{loggingOut ? 'Logging out...' : 'Log out'}</span>
                                        </button>
                                    </div>
                                ) : null}
                            </li>
                        ) : null}
                    </ul>
                </div>
            </div>
        </nav>
    );
}

export default Navbar;
