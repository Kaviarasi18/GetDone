import React, { useEffect, useRef, useState, useCallback } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import { toast } from "react-hot-toast";
import { Capacitor } from "@capacitor/core";

function AmbientCanvas() {
  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const stateRef = useRef({
    width: 0, height: 0, dpr: 1, particles: [], lines: [], running: false, reducedMotion: false,
  });

  const draw = useCallback((time) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const s = stateRef.current;
    const { width, height } = s;
    if (width === 0 || height === 0) return;
    const cx = width * 0.5;
    const cy = height * 0.46;
    ctx.clearRect(0, 0, width, height);

    const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(width, height) * 0.55);
    coreGrad.addColorStop(0, "rgba(37,99,235,0.12)");
    coreGrad.addColorStop(0.35, "rgba(236,72,153,0.06)");
    coreGrad.addColorStop(1, "rgba(11,11,15,0)");
    ctx.fillStyle = coreGrad;
    ctx.fillRect(0, 0, width, height);

    const corePulse = 0.5 + 0.5 * Math.sin(time * 0.0006);
    ctx.beginPath();
    ctx.arc(cx, cy, 64 + corePulse * 10, 0, Math.PI * 2);
    const ringGrad = ctx.createLinearGradient(cx - 64, cy, cx + 64, cy);
    ringGrad.addColorStop(0, `rgba(37,99,235,${0.12 + corePulse * 0.08})`);
    ringGrad.addColorStop(1, `rgba(236,72,153,${0.12 + corePulse * 0.08})`);
    ctx.strokeStyle = ringGrad;
    ctx.lineWidth = 1;
    ctx.stroke();

    s.lines.forEach((line) => {
      ctx.beginPath();
      const step = 8;
      for (let x = 0; x <= width; x += step) {
        const y = line.baseY + Math.sin(x * line.freq + time * line.speed + line.phase) * line.amplitude + Math.sin(x * line.freq * 2.3 + time * line.speed * 0.6) * (line.amplitude * 0.25);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = line.color;
      ctx.lineWidth = line.width;
      ctx.stroke();
    });

    s.particles.forEach((p) => {
      p.angle += p.speed;
      const pulse = 0.5 + 0.5 * Math.sin(time * p.pulseSpeed + p.phase);
      const x = cx + Math.cos(p.angle) * p.radius;
      const y = cy + Math.sin(p.angle) * p.radius * 0.62;
      const r = p.size * (0.65 + pulse * 0.6);
      const alpha = 0.12 + pulse * 0.35;
      const color = p.hue === "blue" ? "37,99,235" : "236,72,153";
      ctx.beginPath();
      ctx.arc(x, y, r * 3.2, 0, Math.PI * 2);
      const glow = ctx.createRadialGradient(x, y, 0, x, y, r * 3.2);
      glow.addColorStop(0, `rgba(${color},${alpha * 0.55})`);
      glow.addColorStop(1, `rgba(${color},0)`);
      ctx.fillStyle = glow;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${color},${alpha + 0.25})`;
      ctx.fill();
    });
  }, []);

  const loop = useCallback((time) => {
    const s = stateRef.current;
    if (!s.running) return;
    draw(time);
    rafRef.current = requestAnimationFrame(loop);
  }, [draw]);

  const start = useCallback(() => {
    const s = stateRef.current;
    if (s.running || s.reducedMotion || s.width === 0) return;
    s.running = true;
    rafRef.current = requestAnimationFrame(loop);
  }, [loop]);

  const stop = useCallback(() => {
    const s = stateRef.current;
    s.running = false;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
  }, []);

  const handleResize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const s = stateRef.current;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    s.width = rect.width;
    s.height = rect.height;
    s.dpr = dpr;
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (rect.width === 0) { stop(); }
    else if (!s.reducedMotion) { start(); }
    else { draw(performance.now()); }
  }, [start, stop, draw]);

  useEffect(() => {
    const s = stateRef.current;
    s.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const PARTICLE_COUNT = 46;
    s.particles = Array.from({ length: PARTICLE_COUNT }, () => ({
      angle: Math.random() * Math.PI * 2,
      radius: 70 + Math.random() * 230,
      speed: (0.00018 + Math.random() * 0.00045) * (Math.random() < 0.5 ? 1 : -1),
      size: 1 + Math.random() * 1.8,
      hue: Math.random() < 0.5 ? "blue" : "pink",
      phase: Math.random() * Math.PI * 2,
      pulseSpeed: 0.0009 + Math.random() * 0.0014,
    }));
    s.lines = [
      { amplitude: 26, freq: 0.0042, speed: 0.00035, phase: 0.4, width: 1, color: "rgba(37,99,235,0.12)" },
      { amplitude: 34, freq: 0.0032, speed: -0.0003, phase: 1.8, width: 1, color: "rgba(236,72,153,0.1)" },
      { amplitude: 22, freq: 0.005, speed: 0.00028, phase: 3.1, width: 1, color: "rgba(37,99,235,0.08)" },
    ];
    handleResize();
    const canvas = canvasRef.current;
    if (canvas) {
      const rect = canvas.getBoundingClientRect();
      s.lines = s.lines.map((l, i) => ({ ...l, baseY: [0.28, 0.52, 0.74][i] * rect.height }));
    }
    if (!s.reducedMotion) start();
    else draw(performance.now());
    const onVisibility = () => { if (document.hidden) stop(); else handleResize(); };
    window.addEventListener("resize", handleResize);
    document.addEventListener("visibilitychange", onVisibility);
    return () => { stop(); window.removeEventListener("resize", handleResize); document.removeEventListener("visibilitychange", onVisibility); };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />;
}

function FormField({ id, label, type = "text", value, onChange, error, autoComplete, showToggle, onToggle, visible }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-300">{label}</label>
      <div className="relative">
        <input
          id={id}
          name={id}
          type={showToggle ? (visible ? "text" : "password") : type}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`w-full rounded-xl bg-white/5 border px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 transition-all duration-150 focus:outline-none focus:border-electric/50 focus:ring-1 focus:ring-electric/30 ${error ? "border-red-400" : "border-white/10"} ${showToggle ? "pr-10" : ""}`}
        />
        {showToggle && (
          <button
            type="button"
            onClick={onToggle}
            aria-label={visible ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>
      {error && <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs text-red-400">{error}</p>}
    </div>
  );
}

export default function GetDoneSignup() {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [status, setStatus] = useState("idle");
  const navigate = useNavigate();

  useEffect(() => {
    const createProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data: existing } = await supabase.from("profiles").select("id").eq("id", user.id).maybeSingle();
      if (!existing) {
        await supabase.from("profiles").insert({
          id: user.id, email: user.email, full_name: user.user_metadata?.full_name || form.name, role: "worker", jobs_posted: 0,
        });
      }
    };
    if (status === "success") createProfile();
  }, [status]);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = "Enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = "Enter a valid email address.";
    if (form.password.length < 8) next.password = "Use at least 8 characters.";
    if (form.confirm !== form.password) next.confirm = "Passwords don't match.";
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    try {
      setStatus("loading");
      const { error } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: { data: { full_name: form.name } },
      });
      if (error) throw error;
      setStatus("success");
      setTimeout(() => { navigate("/"); }, 2000);
    } catch (error) {
      toast.error(error.message);
      setStatus("idle");
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden">
      <div className="relative hidden w-[55%] flex-col justify-center overflow-hidden lg:flex">
        <AmbientCanvas />
        <div className="relative z-10 mx-auto max-w-md px-12 text-center">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-electric to-neon flex items-center justify-center mx-auto mb-6 shadow-lg shadow-electric/20">
            <span className="text-white font-black text-2xl">G</span>
          </div>
          <h1 className="mt-2 text-5xl font-semibold leading-[1.1] tracking-tight text-white">
            Start Your{" "}
            <span className="bg-gradient-to-r from-electric to-neon bg-clip-text text-transparent">Journey</span>
          </h1>
          <p className="mx-auto mt-5 max-w-sm text-base leading-relaxed text-slate-400">
            Find work, hire talent, and get things done.
          </p>
        </div>
      </div>

      <div className="flex w-full flex-1 items-center justify-center overflow-y-auto px-6 py-10 lg:w-[45%]">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center justify-center lg:justify-start">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-electric to-neon flex items-center justify-center shadow-lg shadow-electric/20">
              <span className="text-white font-black">G</span>
            </div>
          </div>

          {status === "success" ? (
            <div className="glass rounded-2xl border border-emerald-500/20 px-5 py-8 text-center">
              <div className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6 text-emerald-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
              </div>
              <h2 className="text-lg font-semibold text-emerald-400">Account created</h2>
              <p className="mt-2 text-sm text-emerald-300">Welcome to Get Done, {form.name.split(" ")[0] || "there"}. You're all set.</p>
              <p className="mt-3 text-xs text-emerald-400/60">Redirecting...</p>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-semibold tracking-tight text-white">Create Account</h1>
              <p className="mt-1.5 text-sm text-slate-400">Join thousands of freelancers and employers.</p>

              <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-4">
                <FormField id="name" label="Full Name" value={form.name} onChange={update("name")} error={errors.name} autoComplete="name" />
                <FormField id="email" label="Email Address" type="email" value={form.email} onChange={update("email")} error={errors.email} autoComplete="email" />
                <FormField id="password" label="Password" value={form.password} onChange={update("password")} error={errors.password} autoComplete="new-password" showToggle visible={showPassword} onToggle={() => setShowPassword((v) => !v)} />
                <FormField id="confirm" label="Confirm Password" value={form.confirm} onChange={update("confirm")} error={errors.confirm} autoComplete="new-password" showToggle visible={showConfirm} onToggle={() => setShowConfirm((v) => !v)} />

                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="mt-2 flex w-full items-center justify-center gap-2 btn-primary !py-2.5 cursor-pointer disabled:opacity-60"
                >
                  {status === "loading" ? (
                    <><Loader2 className="h-4 w-4 animate-spin" /> Creating account&hellip;</>
                  ) : (
                    "Create Account"
                  )}
                </button>
              </form>

              <div className="my-6 flex items-center gap-3">
                <span className="h-px flex-1 bg-white/10" />
                <span className="text-xs font-medium uppercase tracking-wide text-slate-500">Or</span>
                <span className="h-px flex-1 bg-white/10" />
              </div>

              <button
                onClick={async () => {
                  const redirectTo = Capacitor.isNativePlatform() ? "com.getdone.app://login" : window.location.origin;
                  await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo } });
                }}
                className="w-full flex items-center justify-center gap-3 border border-white/10 bg-white/5 hover:bg-white/10 py-3 rounded-xl transition-all text-sm text-slate-300 hover:text-white cursor-pointer"
              >
                <FcGoogle className="text-xl" />
                Continue with Google
              </button>

              <p className="mt-7 text-center text-sm text-slate-400">
                Already have an account?{" "}
                <button type="button" onClick={() => navigate("/login")} className="font-medium text-electric hover:text-blue-400 hover:underline transition-colors cursor-pointer">
                  Sign In
                </button>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
