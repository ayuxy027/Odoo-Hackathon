import { useState, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";

import logo from "@/assets/logo.png";

export const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const closeTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const location = useLocation();
  const { isAuthenticated, user, logout } = useAuth();

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
    setOpenDropdown(null);
  };

  const navGroups = {
    main: [
      { to: "/", label: "Home" },
      { to: "/dashboard", label: "Dashboard" },
    ],
    inventory: [
      { to: "/products", label: "Products" },
      { to: "/receipts", label: "Receipts" },
      { to: "/deliveries", label: "Deliveries" },
      { to: "/internal-transfers", label: "Internal Transfers" },
      { to: "/stock-adjustments", label: "Stock Adjustments" },
      { to: "/move-history", label: "Move History" },
    ],
    system: [
      { to: "/settings", label: "Settings" },
      { to: "/health", label: "Health" },
      { to: "/about", label: "About" },
    ],
  };

  const isActive = (path: string) => location.pathname === path;

  const isInGroup = (group: typeof navGroups[keyof typeof navGroups]) => {
    return group.some((item) => isActive(item.to));
  };

  const handleDropdownEnter = (dropdown: string) => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setOpenDropdown(dropdown);
  };

  const handleDropdownLeave = () => {
    closeTimeoutRef.current = setTimeout(() => {
      setOpenDropdown(null);
    }, 150); // Small delay to allow moving to dropdown
  };

  return (
    <header className="flex items-center justify-center px-4 sm:px-6 py-3 md:py-4 shadow-sm max-w-5xl rounded-full mx-auto w-full bg-white relative z-50">
      {/* Logo */}
      <Link to="/" className="absolute left-4 sm:left-6 flex items-center z-10">
        <img
          src={logo}
          alt="StockMaster Logo"
          className="h-8 w-auto object-contain"
        />
      </Link>

      {/* Centered Desktop Navigation */}
      <nav className="hidden lg:flex items-center gap-1 mx-auto">
        {/* Main Links */}
        <div className="flex items-center gap-1">
          {navGroups.main.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isActive(link.to)
                  ? "bg-indigo-600 text-white"
                  : "text-gray-700 hover:text-indigo-600 hover:bg-gray-100"
                }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Inventory Dropdown */}
        <div
          className="relative"
          onMouseEnter={() => handleDropdownEnter("inventory")}
          onMouseLeave={handleDropdownLeave}
        >
          <button
            type="button"
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-1 ${isInGroup(navGroups.inventory)
                ? "bg-indigo-600 text-white"
                : "text-gray-700 hover:text-indigo-600 hover:bg-gray-100"
              }`}
          >
            Inventory
            <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${openDropdown === "inventory" ? "rotate-180" : ""}`} />
          </button>
          {openDropdown === "inventory" && (
            <div
              className="absolute top-full left-0 mt-2 w-56 bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-[100] transition-opacity duration-200"
              onMouseEnter={() => handleDropdownEnter("inventory")}
              onMouseLeave={handleDropdownLeave}
            >
              {navGroups.inventory.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => {
                    setOpenDropdown(null);
                    if (closeTimeoutRef.current) {
                      clearTimeout(closeTimeoutRef.current);
                    }
                  }}
                  className={`block px-4 py-2 text-sm transition-colors duration-150 ${isActive(link.to)
                      ? "bg-indigo-50 text-indigo-600 font-medium"
                      : "text-gray-700 hover:bg-gray-100 hover:text-indigo-600"
                    }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* System Dropdown */}
        <div
          className="relative"
          onMouseEnter={() => handleDropdownEnter("system")}
          onMouseLeave={handleDropdownLeave}
        >
          <button
            type="button"
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-1 ${isInGroup(navGroups.system)
                ? "bg-indigo-600 text-white"
                : "text-gray-700 hover:text-indigo-600 hover:bg-gray-100"
              }`}
          >
            System
            <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${openDropdown === "system" ? "rotate-180" : ""}`} />
          </button>
          {openDropdown === "system" && (
            <div
              className="absolute top-full left-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-[100] transition-opacity duration-200"
              onMouseEnter={() => handleDropdownEnter("system")}
              onMouseLeave={handleDropdownLeave}
            >
              {navGroups.system.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => {
                    setOpenDropdown(null);
                    if (closeTimeoutRef.current) {
                      clearTimeout(closeTimeoutRef.current);
                    }
                  }}
                  className={`block px-4 py-2 text-sm transition-colors duration-150 ${isActive(link.to)
                      ? "bg-indigo-50 text-indigo-600 font-medium"
                      : "text-gray-700 hover:bg-gray-100 hover:text-indigo-600"
                    }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      </nav>

      {/* Auth Buttons - Desktop */}
      <div className="absolute right-4 sm:right-6 hidden lg:flex items-center gap-2 z-10">
        {isAuthenticated ? (
          <>
            <span className="text-sm text-gray-700">
              {user?.firstName} {user?.lastName}
            </span>
            <Button
              onClick={logout}
              variant="outline"
              className="px-4 py-2 rounded-lg shadow-md transition-all"
            >
              Logout
            </Button>
          </>
        ) : (
          <>
            <Link to="/login">
              <Button
                variant="outline"
                className="px-4 py-2 rounded-lg shadow-md transition-all"
              >
                Login
              </Button>
            </Link>
            <Link to="/register">
              <Button className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg shadow-md transition-all">
                Sign Up
              </Button>
            </Link>
          </>
        )}
      </div>

      {/* Mobile menu toggle */}
      <button
        onClick={toggleMenu}
        className="lg:hidden absolute right-4 text-gray-600 hover:text-gray-900 transition-colors z-10"
        aria-label="Toggle menu"
      >
        <Menu className="w-6 h-6" />
      </button>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="lg:hidden absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-lg border border-gray-200 py-4 z-[100]">
          <div className="px-4 space-y-1">
            <div className="pb-2 mb-2 border-b border-gray-200">
              <p className="text-xs font-semibold text-gray-500 uppercase px-2">Main</p>
              {navGroups.main.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={closeMenu}
                  className={`block px-2 py-2 rounded-md text-sm transition-colors ${isActive(link.to)
                  ? "bg-indigo-600 text-white"
                  : "text-gray-700 hover:text-indigo-600 hover:bg-gray-100"
                    }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <div className="pb-2 mb-2 border-b border-gray-200">
              <p className="text-xs font-semibold text-gray-500 uppercase px-2">Inventory</p>
              {navGroups.inventory.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={closeMenu}
                  className={`block px-2 py-2 rounded-md text-sm transition-colors ${isActive(link.to)
                  ? "bg-indigo-600 text-white"
                  : "text-gray-700 hover:text-indigo-600 hover:bg-gray-100"
                    }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <div className="pb-2 mb-2">
              <p className="text-xs font-semibold text-gray-500 uppercase px-2">System</p>
              {navGroups.system.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={closeMenu}
                  className={`block px-2 py-2 rounded-md text-sm transition-colors ${isActive(link.to)
                  ? "bg-indigo-600 text-white"
                  : "text-gray-700 hover:text-indigo-600 hover:bg-gray-100"
                    }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <div className="pt-2 border-t border-gray-200 space-y-2">
              {isAuthenticated ? (
                <>
                  <div className="px-2 py-2 text-sm text-gray-700">
                    {user?.firstName} {user?.lastName}
                  </div>
                  <Button
                    onClick={() => {
                      logout();
                      closeMenu();
                    }}
                    variant="outline"
                    className="w-full"
                  >
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={closeMenu}>
                    <Button variant="outline" className="w-full">
                      Login
                    </Button>
                  </Link>
                  <Link to="/register" onClick={closeMenu}>
                    <Button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white">
                      Sign Up
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
