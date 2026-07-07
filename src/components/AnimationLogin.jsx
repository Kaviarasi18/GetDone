import React, { useEffect, useRef } from "react";

export default function AnimatedLoginHero() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const width = canvas.width = canvas.offsetWidth;
    const height = canvas.height = canvas.offsetHeight;

    let animationId;
    let time = 0;

    const particles = [];

    class Particle {
      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = Math.random() * 60 + 20;
        this.speedX = (Math.random() - 0.5) * 0.5;
        this.speedY = (Math.random() - 0.5) * 0.5;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.02;
        this.type = Math.floor(Math.random() * 4);
        this.opacity = Math.random() * 0.2 + 0.05;
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.rotation += this.rotationSpeed;
        if (this.x - this.size / 2 < 0 || this.x + this.size / 2 > width) this.speedX *= -1;
        if (this.y - this.size / 2 < 0 || this.y + this.size / 2 > height) this.speedY *= -1;
        this.x = Math.max(this.size / 2, Math.min(width - this.size / 2, this.x));
        this.y = Math.max(this.size / 2, Math.min(height - this.size / 2, this.y));
      }

      draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        const s = this.size;
        ctx.strokeStyle = "rgba(37, 99, 235, 0.3)";
        ctx.lineWidth = 2;
        switch (this.type) {
          case 0:
            ctx.beginPath(); ctx.arc(0, 0, s / 2, 0, Math.PI * 2); ctx.stroke(); break;
          case 1:
            ctx.strokeRect(-s / 2, -s / 2, s, s); break;
          case 2:
            ctx.beginPath(); ctx.moveTo(-s / 2 + 8, -s / 2); ctx.lineTo(s / 2 - 8, -s / 2);
            ctx.quadraticCurveTo(s / 2, -s / 2, s / 2, -s / 2 + 8);
            ctx.lineTo(s / 2, s / 2 - 8); ctx.quadraticCurveTo(s / 2, s / 2, s / 2 - 8, s / 2);
            ctx.lineTo(-s / 2 + 8, s / 2); ctx.quadraticCurveTo(-s / 2, s / 2, -s / 2, s / 2 - 8);
            ctx.lineTo(-s / 2, -s / 2 + 8); ctx.quadraticCurveTo(-s / 2, -s / 2, -s / 2 + 8, -s / 2);
            ctx.closePath(); ctx.stroke(); break;
          case 3:
            ctx.beginPath(); ctx.moveTo(0, -s / 2); ctx.lineTo(s / 2, 0); ctx.lineTo(0, s / 2); ctx.lineTo(-s / 2, 0); ctx.closePath(); ctx.stroke(); break;
        }
        ctx.restore();
      }
    }

    for (let i = 0; i < 12; i++) particles.push(new Particle());

    const nodes = [
      { x: 0.2, y: 0.15 }, { x: 0.35, y: 0.25 }, { x: 0.5, y: 0.1 }, { x: 0.65, y: 0.2 }, { x: 0.75, y: 0.35 },
    ];

    const drawGShape = (ctx, centerX, centerY, size, rotation) => {
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(rotation);
      ctx.strokeStyle = "rgba(37, 99, 235, 0.4)";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      const r = size / 2;
      ctx.beginPath();
      ctx.arc(0, 0, r, Math.PI / 4, Math.PI * 1.75, false);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(r * Math.cos(Math.PI / 4), r * Math.sin(Math.PI / 4));
      ctx.lineTo(r * 0.6 * Math.cos(Math.PI / 4), r * 0.6 * Math.sin(Math.PI / 4));
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(r * 0.6 * Math.cos(Math.PI / 4), r * 0.6 * Math.sin(Math.PI / 4));
      ctx.lineTo(0, r * 0.6 * Math.sin(Math.PI / 4));
      ctx.stroke();
      ctx.restore();
    };

    const animate = () => {
      time += 0.005;
      const gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, "#0B0B0F");
      gradient.addColorStop(0.5, "#0F172A");
      gradient.addColorStop(1, "#1E1B4B");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = "rgba(37, 99, 235, 0.15)";
      const circle1Y = Math.sin(time * 0.3) * 100;
      ctx.beginPath(); ctx.arc(width * 0.2, height * 0.3 + circle1Y, 250, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = "rgba(236, 72, 153, 0.1)";
      const circle2X = Math.cos(time * 0.25) * 80;
      ctx.beginPath(); ctx.arc(width * 0.8 + circle2X, height * 0.7, 300, 0, Math.PI * 2); ctx.fill();

      particles.forEach((p) => { p.update(); p.draw(ctx); });

      ctx.strokeStyle = "rgba(37, 99, 235, 0.15)";
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          ctx.beginPath(); ctx.moveTo(nodes[i].x * width, nodes[i].y * height); ctx.lineTo(nodes[j].x * width, nodes[j].y * height); ctx.stroke();
        }
      }
      nodes.forEach((node, idx) => {
        const pulse = Math.sin(time * 2 + idx) * 2 + 4;
        ctx.fillStyle = "rgba(37, 99, 235, 0.5)";
        ctx.beginPath(); ctx.arc(node.x * width, node.y * height, pulse, 0, Math.PI * 2); ctx.fill();
      });

      const gX = width * 0.15;
      const gY = height * 0.5;
      drawGShape(ctx, gX, gY, 150, time * 0.3);

      ctx.strokeStyle = "rgba(37, 99, 235, 0.15)";
      ctx.lineWidth = 3;
      ctx.save();
      ctx.translate(width * 0.75, height * 0.5);
      ctx.rotate(time * 0.4);
      ctx.strokeRect(-40, -40, 80, 80);
      ctx.restore();

      ctx.save();
      ctx.translate(width * 0.85, height * 0.25);
      ctx.rotate(time * -0.3);
      ctx.beginPath(); ctx.moveTo(0, -50); ctx.lineTo(50, 0); ctx.lineTo(0, 50); ctx.lineTo(-50, 0); ctx.closePath(); ctx.stroke();
      ctx.restore();

      for (let i = 0; i < 15; i++) {
        const dotX = Math.sin(time * 0.5 + i) * (width * 0.3) + width * 0.5;
        const dotY = Math.cos(time * 0.3 + i * 0.5) * (height * 0.3) + height * 0.5;
        ctx.fillStyle = `rgba(37, 99, 235, ${0.2 + Math.sin(time + i) * 0.15})`;
        ctx.beginPath(); ctx.arc(dotX, dotY, 2, 0, Math.PI * 2); ctx.fill();
      }

      animationId = requestAnimationFrame(animate);
    };

    animate();
    return () => cancelAnimationFrame(animationId);
  }, []);

  return (
    <div className="relative hidden md:flex w-1/2 h-screen overflow-hidden items-center justify-center">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      <div className="relative z-10 text-center px-8 max-w-md">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-electric to-neon flex items-center justify-center mx-auto mb-6 shadow-lg shadow-electric/20">
          <span className="text-white font-black text-2xl">G</span>
        </div>
        <h1 className="text-4xl font-bold text-white">Welcome Back</h1>
        <p className="text-slate-400 mt-3 text-lg">Sign in to continue your journey</p>
      </div>
    </div>
  );
}
