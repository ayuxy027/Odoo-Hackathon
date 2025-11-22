import { Instagram, Linkedin, Twitter } from "lucide-react";

export function Footer() {
  return (
    <div className="w-full max-w-[1400px] mx-auto px-4 sm:px-6 pb-40 relative overflow-hidden">
      {/* Main Footer Card */}
      <footer className="bg-white rounded-[2rem] p-6 md:px-12 md:py-8 shadow-[0_8px_32px_rgba(0,0,0,0.08)] relative z-10 font-['Inter']">

        {/* Content Wrapper */}
        <div className="flex flex-col md:flex-row justify-between gap-8 mb-8">
          {/* Brand Section */}
          <div className="max-w-xs">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 bg-stone-900 rounded-lg flex items-center justify-center shadow-sm">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M7 17L17 7M7 7L17 17" />
                </svg>
              </div>
              <span className="font-bold text-xl text-stone-900 tracking-tight">StockMaster</span>
            </div>
            <p className="text-sm text-stone-500 leading-relaxed mb-6 font-medium">
              StockMaster empowers teams to transform raw data into clear, compelling visuals — making insights easier to share, understand, and act on.
            </p>
            <div className="flex gap-4">
              <a href="#" className="text-stone-900 hover:text-stone-600 transition-colors p-2 hover:bg-stone-100 rounded-full">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="text-stone-900 hover:text-stone-600 transition-colors p-2 hover:bg-stone-100 rounded-full">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="#" className="text-stone-900 hover:text-stone-600 transition-colors p-2 hover:bg-stone-100 rounded-full">
                <Linkedin className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Links Section */}
          <div className="flex flex-wrap gap-10 md:gap-16">
            <div className="flex flex-col gap-4">
              <h4 className="text-sm font-bold text-stone-900">Product</h4>
              <ul className="space-y-3">
                <li><a href="#" className="text-sm text-stone-500 hover:text-stone-900 transition-colors font-medium">Features</a></li>
                <li><a href="#" className="text-sm text-stone-500 hover:text-stone-900 transition-colors font-medium">Pricing</a></li>
                <li><a href="#" className="text-sm text-stone-500 hover:text-stone-900 transition-colors font-medium">Integrations</a></li>
                <li><a href="#" className="text-sm text-stone-500 hover:text-stone-900 transition-colors font-medium">Changelog</a></li>
              </ul>
            </div>
            <div className="flex flex-col gap-4">
              <h4 className="text-sm font-bold text-stone-900">Resources</h4>
              <ul className="space-y-3">
                <li><a href="#" className="text-sm text-stone-500 hover:text-stone-900 transition-colors font-medium">Documentation</a></li>
                <li><a href="#" className="text-sm text-stone-500 hover:text-stone-900 transition-colors font-medium">Tutorials</a></li>
                <li><a href="#" className="text-sm text-stone-500 hover:text-stone-900 transition-colors font-medium">Blog</a></li>
                <li><a href="#" className="text-sm text-stone-500 hover:text-stone-900 transition-colors font-medium">Support</a></li>
              </ul>
            </div>
            <div className="flex flex-col gap-4">
              <h4 className="text-sm font-bold text-stone-900">Company</h4>
              <ul className="space-y-3">
                <li><a href="#" className="text-sm text-stone-500 hover:text-stone-900 transition-colors font-medium">About</a></li>
                <li><a href="#" className="text-sm text-stone-500 hover:text-stone-900 transition-colors font-medium">Careers</a></li>
                <li><a href="#" className="text-sm text-stone-500 hover:text-stone-900 transition-colors font-medium">Contact</a></li>
                <li><a href="#" className="text-sm text-stone-500 hover:text-stone-900 transition-colors font-medium">Partners</a></li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="pt-6 border-t border-stone-100 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-stone-500 font-medium">© 2025 StockMaster. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="text-xs text-stone-500 hover:text-stone-900 underline decoration-stone-200 underline-offset-4 transition-all font-medium">Privacy Policy</a>
            <a href="#" className="text-xs text-stone-500 hover:text-stone-900 underline decoration-stone-200 underline-offset-4 transition-all font-medium">Terms of Service</a>
            <a href="#" className="text-xs text-stone-500 hover:text-stone-900 underline decoration-stone-200 underline-offset-4 transition-all font-medium">Cookies Settings</a>
          </div>
        </div>
      </footer>

      {/* Large Fading Text Background - Outside the Card, at the bottom of the wrapper */}
      <div className="absolute bottom-0 left-0 w-full flex justify-center pointer-events-none select-none overflow-hidden z-0">
        <span className="text-[14rem] md:text-[18rem] font-bold text-stone-200/50 leading-none tracking-tighter whitespace-nowrap translate-y-[35%]"
          style={{
            maskImage: 'linear-gradient(to bottom, black 20%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, black 20%, transparent 100%)'
          }}>
          StockMaster
        </span>
      </div>
    </div>
  );
}
