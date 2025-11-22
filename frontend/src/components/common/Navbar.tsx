import { useState } from "react"
import { Link } from "react-router-dom"
import { Menu, X } from "lucide-react"

export const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen)
  }

  const closeMenu = () => {
    setIsMenuOpen(false)
  }

  return (
    <header className="flex items-center justify-between px-6 py-3 md:py-4 shadow-sm max-w-5xl rounded-full mx-auto w-full bg-white">
      <Link to="/" className="flex items-center">
        <img
          src="https://raw.githubusercontent.com/prebuiltui/prebuiltui/main/assets/dummyLogo/prebuiltuiDummyLogo.svg"
          alt="Logo"
          className="h-8"
        />
      </Link>

      {/* Desktop Navigation */}
      <nav className="hidden md:flex items-center gap-8 text-gray-900 text-sm font-normal ml-auto">
        <Link
          to="/products"
          className="relative pb-1 hover:-translate-y-1 transition-all duration-300 ease-in-out will-change-transform before:content-[''] before:absolute before:z-[-1] before:-bottom-1.5 before:left-0 before:right-0 before:h-1 before:bg-[#A6A6A6] before:rounded-full before:scale-y-0 before:origin-bottom before:transition-transform before:duration-300 before:ease-in-out hover:before:scale-y-100"
        >
          Products
        </Link>
        <Link
          to="/receipts"
          className="relative pb-1 hover:-translate-y-1 transition-all duration-300 ease-in-out will-change-transform before:content-[''] before:absolute before:z-[-1] before:-bottom-1.5 before:left-0 before:right-0 before:h-1 before:bg-[#A6A6A6] before:rounded-full before:scale-y-0 before:origin-bottom before:transition-transform before:duration-300 before:ease-in-out hover:before:scale-y-100"
        >
          Receipts
        </Link>
        <Link
          to="/deliveries"
          className="relative pb-1 hover:-translate-y-1 transition-all duration-300 ease-in-out will-change-transform before:content-[''] before:absolute before:z-[-1] before:-bottom-1.5 before:left-0 before:right-0 before:h-1 before:bg-[#A6A6A6] before:rounded-full before:scale-y-0 before:origin-bottom before:transition-transform before:duration-300 before:ease-in-out hover:before:scale-y-100"
        >
          Deliveries
        </Link>
        <Link
          to="/settings"
          className="relative pb-1 hover:-translate-y-1 transition-all duration-300 ease-in-out will-change-transform before:content-[''] before:absolute before:z-[-1] before:-bottom-1.5 before:left-0 before:right-0 before:h-1 before:bg-[#A6A6A6] before:rounded-full before:scale-y-0 before:origin-bottom before:transition-transform before:duration-300 before:ease-in-out hover:before:scale-y-100"
        >
          Settings
        </Link>
      </nav>

      {/* Mobile Navigation */}
      <nav
        className={`md:hidden absolute top-0 left-0 h-full w-full bg-white/95 backdrop-blur-md flex flex-col items-center justify-center gap-8 text-gray-900 text-sm font-normal transition-all duration-300 ${
          isMenuOpen ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
        style={{ zIndex: 50 }}
      >
        <Link
          to="/products"
          className="hover:text-indigo-600 transition-colors"
          onClick={closeMenu}
        >
          Products
        </Link>
        <Link
          to="/receipts"
          className="hover:text-indigo-600 transition-colors"
          onClick={closeMenu}
        >
          Receipts
        </Link>
        <Link
          to="/deliveries"
          className="hover:text-indigo-600 transition-colors"
          onClick={closeMenu}
        >
          Deliveries
        </Link>
        <Link
          to="/settings"
          className="hover:text-indigo-600 transition-colors"
          onClick={closeMenu}
        >
          Settings
        </Link>
        <button
          onClick={closeMenu}
          className="absolute top-6 right-6 text-gray-600 hover:text-gray-900 transition-colors"
          aria-label="Close menu"
        >
          <X className="w-6 h-6" />
        </button>
      </nav>

      {/* Mobile menu toggle */}
      <button
        onClick={toggleMenu}
        className="md:hidden text-gray-600 hover:text-gray-900 transition-colors"
        aria-label="Toggle menu"
      >
        <Menu className="w-6 h-6" />
      </button>
    </header>
  )
}
