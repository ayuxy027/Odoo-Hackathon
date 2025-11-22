import { Link } from "react-router-dom";
import { Github, Linkedin, Instagram } from "lucide-react";

export const Footer = () => {
  const productLinks = [
    { to: "/products", label: "Features" },
    { to: "/products", label: "Pricing" },
    { to: "/products", label: "Integrations" },
    { to: "/products", label: "Changelog" },
  ];

  const resourceLinks = [
    { to: "/about", label: "Documentation" },
    { to: "/about", label: "Tutorials" },
    { to: "/about", label: "Blog" },
    { to: "/settings", label: "Support" },
  ];

  const companyLinks = [
    { to: "/about", label: "About" },
    { to: "/about", label: "Careers" },
    { to: "/about", label: "Contact" },
    { to: "/about", label: "Partners" },
  ];

  const legalLinks = [
    { to: "/about", label: "Privacy Policy" },
    { to: "/about", label: "Terms of Service" },
    { to: "/settings", label: "Cookies Settings" },
  ];

  const socialLinks = [
    { 
      href: "https://twitter.com", 
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
        </svg>
      ),
      label: "Twitter"
    },
    { 
      href: "https://instagram.com", 
      icon: <Instagram className="w-5 h-5" />,
      label: "Instagram"
    },
    { 
      href: "https://linkedin.com", 
      icon: <Linkedin className="w-5 h-5" />,
      label: "LinkedIn"
    },
    { 
      href: "https://github.com", 
      icon: <Github className="w-5 h-5" />,
      label: "GitHub"
    },
  ];

  return (
    <footer className="w-full max-w-7xl mx-auto px-4 pb-8">
      <div className="bg-white rounded-3xl shadow-lg p-8 md:p-12">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand Section */}
          <div className="lg:col-span-2">
            <div className="flex items-center mb-4">
              <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">G</span>
              </div>
              <span className="ml-2 text-xl font-semibold text-gray-900">
                Graphy
              </span>
            </div>
            <p className="text-gray-600 text-sm leading-relaxed max-w-sm">
              Graphy empowers teams to transform raw data into clear, compelling
              visuals — making insights easier to share, understand, and act on.
            </p>
            {/* Social Links */}
            <div className="flex items-center gap-4 mt-6">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="text-gray-600 hover:text-gray-900 transition-colors"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Product Links */}
          <div>
            <h3 className="text-gray-900 font-semibold text-sm mb-4">
              Product
            </h3>
            <ul className="space-y-3">
              {productLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-gray-600 text-sm hover:text-gray-900 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources Links */}
          <div>
            <h3 className="text-gray-900 font-semibold text-sm mb-4">
              Resources
            </h3>
            <ul className="space-y-3">
              {resourceLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-gray-600 text-sm hover:text-gray-900 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h3 className="text-gray-900 font-semibold text-sm mb-4">
              Company
            </h3>
            <ul className="space-y-3">
              {companyLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-gray-600 text-sm hover:text-gray-900 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="mt-12 pt-8 border-t border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-500 text-sm">
            © 2025 Graphy. All rights reserved.
          </p>
          <div className="flex items-center gap-6 flex-wrap justify-center">
            {legalLinks.map((link, index) => (
              <Link
                key={link.label}
                to={link.to}
                className="text-gray-600 text-sm hover:text-gray-900 transition-colors underline"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};
