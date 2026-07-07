import { Link } from "react-router-dom";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative pb-24 md:pb-0">
      <div className="absolute inset-0 bg-gradient-to-b from-deep-black via-midnight/80 to-deep-black" />
      <div className="relative max-w-7xl mx-auto px-6 py-12 md:py-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-y-10 gap-x-6 md:gap-12">
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-electric to-neon flex items-center justify-center shadow-lg shadow-electric/20">
                <span className="text-white font-black">G</span>
              </div>
              <span className="text-white font-bold text-lg">GetDone</span>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed mb-6 max-w-xs">
              Connecting skilled workers with local job opportunities. Post work, offer services, and grow your career — all from one platform.
            </p>
            <div className="flex gap-3">
              {[
                { label: "Facebook", path: "M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z" },
                { label: "Twitter", path: "M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z" },
                { label: "Instagram", path: "M16 4H8a4 4 0 00-4 4v8a4 4 0 004 4h8a4 4 0 004-4V8a4 4 0 00-4-4zm-4 11a3 3 0 110-6 3 3 0 010 6zm4.5-7a1 1 0 110-2 1 1 0 010 2z" },
                { label: "LinkedIn", path: "M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-4 0v7h-4v-7a6 6 0 016-6zM2 9h4v12H2zM4 2a2 2 0 110 4 2 2 0 010-4z" },
              ].map((social) => (
                <a key={social.label} href="#" aria-label={social.label} className="w-10 h-10 rounded-xl glass hover:bg-electric/20 hover:border-electric/30 flex items-center justify-center transition-all duration-200 group">
                  <svg className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d={social.path} />
                  </svg>
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-white font-bold text-xs uppercase tracking-widest mb-5">For Workers</h4>
            <ul className="space-y-3.5">
              {[
                { label: "Browse Jobs", to: "/job-find" },
                { label: "My Applications", to: "/account/application" },
                { label: "Messages", to: "/account/chat" },
                { label: "Notifications", to: "/account/notification" },
              ].map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-slate-400 hover:text-white text-sm transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold text-xs uppercase tracking-widest mb-5">For Employers</h4>
            <ul className="space-y-3.5">
              {[
                { label: "Post a Job", to: "/post-job" },
                { label: "My Posted Jobs", to: "/account/posted-jobs" },
                { label: "Manage Applicants", to: "/account/posted-jobs" },
                { label: "Messages", to: "/account/chat" },
              ].map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-slate-400 hover:text-white text-sm transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold text-xs uppercase tracking-widest mb-5">Company</h4>
            <ul className="space-y-3.5">
              {[
                { label: "About Us", href: "#" },
                { label: "How It Works", href: "/#how-it-works" },
                { label: "Privacy Policy", href: "#" },
                { label: "Terms of Service", href: "#" },
                { label: "Contact Support", href: "#" },
              ].map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="text-slate-400 hover:text-white text-sm transition-colors">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="relative border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-slate-500 text-sm">© {year} GetDone. All rights reserved.</p>
          <div className="flex items-center gap-1.5 text-slate-500 text-sm">
            <span>Made with</span>
            <svg className="w-4 h-4 text-neon" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
            </svg>
            <span>in India</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
