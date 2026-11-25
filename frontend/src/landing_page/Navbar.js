import React from 'react';
import { Link, NavLink } from 'react-router-dom';

const navLinkClass = ({ isActive }) => `nav-link${isActive ? ' active' : ''}`;

function Navbar() {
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
                        <li className="nav-item">
                            <NavLink className={navLinkClass} to="/login">Login</NavLink>
                        </li>
                        <li className="nav-item">
                            <NavLink className={navLinkClass} to="/signup">Signup</NavLink>
                        </li>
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
                    </ul>
                </div>
            </div>
        </nav>
    );
}

export default Navbar;
