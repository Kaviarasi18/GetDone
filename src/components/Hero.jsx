import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/Usercontext";

export default function Hero() {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <section className={`relative overflow-hidden ${user ? "pt-safe-top" : ""}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="flex flex-col justify-center text-left">
            <div className="self-start mb-6 inline-flex items-center gap-2 glass px-4 py-1.5 rounded-full text-xs font-semibold text-electric border border-electric/20">
              <span className="w-1.5 h-1.5 rounded-full bg-electric animate-pulse" />
              One Account &mdash; Hire & Work
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
              <span className="text-white">Hire Skilled Workers</span>
              <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-electric via-blue-400 to-neon bg-clip-text text-transparent">
                or Find Jobs Near You
              </span>
            </h1>

            <p className="mt-6 text-lg text-slate-400 leading-relaxed max-w-xl">
              GetDone connects customers with trusted professionals and helps workers discover local job opportunities. Post work, offer services, and manage everything from one account.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <button onClick={() => navigate("/job-find")} className="btn-primary text-base px-8 py-4 cursor-pointer">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                Find Work
              </button>
              <button onClick={() => navigate("/post-job")} className="btn-ghost text-base px-8 py-4 cursor-pointer">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
                Hire Workers
              </button>
            </div>

            <div className="mt-8 flex items-center gap-2 text-slate-500">
              <svg className="w-5 h-5 text-electric shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              <span className="text-sm font-medium text-slate-400">Trusted by workers, freelancers, and local service providers.</span>
            </div>
          </div>

          <div className="relative w-full flex justify-center mt-6 lg:mt-0 px-4 sm:px-0">
            <div className="absolute inset-0 bg-gradient-to-br from-electric/10 to-neon/10 rounded-3xl blur-3xl" />
            <div className="relative glass rounded-2xl p-3 border border-white/10 shadow-2xl">
              <img
                src="/hero_workers.png"
                alt="GetDone workspace"
                className="w-full max-w-[280px] sm:max-w-lg lg:max-w-none h-auto object-cover rounded-xl"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
