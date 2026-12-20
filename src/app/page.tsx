
"use client";

import { useEffect, useRef, useState } from "react";

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  async function create() {
    if (!prompt.trim() || loading) return;

    setLoading(true);
    setResponse("");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      const text = await res.text();
      if (!text) throw new Error("O servidor não enviou resposta.");

      const data = JSON.parse(text);

      if (!res.ok) throw new Error(data.error || "Erro na inteligência artificial.");

      setResponse(data.response || "A ULTRA não devolveu uma resposta.");
    } catch (error) {
      setResponse(
        error instanceof Error ? error.message : "Erro ao ligar à ULTRA."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let w = 0;
    let h = 0;
    let frame = 0;
    let time = 0;
    let blink = 1;
    let blinkTime = 0;
    let blinking = false;

    const mouse = { x: 0, y: 0, last: 0 };
    const gaze = { x: 0, y: 0 };
    const particles: { x: number; y: number; vx: number; vy: number }[] = [];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas!.width = w * dpr;
      canvas!.height = h * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      particles.length = 0;
      for (let i = 0; i < 30; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
        });
      }
    }

    function move(e: PointerEvent) {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.last = performance.now();
    }

    function draw(now: number) {
      time += 0.012;
      ctx!.clearRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h * 0.29;
      const r = Math.min(w, h) * 0.105;

      const glow = ctx!.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.65);
      glow.addColorStop(0, "rgba(255,122,26,0.15)");
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx!.fillStyle = glow;
      ctx!.fillRect(0, 0, w, h);

      // Grelha
      ctx!.strokeStyle = "rgba(255,122,26,0.045)";
      ctx!.lineWidth = 1;
      ctx!.beginPath();
      for (let x = 0; x < w; x += 55) {
        ctx!.moveTo(x, 0);
        ctx!.lineTo(x, h);
      }
      for (let y = 0; y < h; y += 55) {
        ctx!.moveTo(0, y);
        ctx!.lineTo(w, y);
      }
      ctx!.stroke();

      // Partículas
      particles.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;

        ctx!.fillStyle = "rgba(255,145,65,0.65)";
        ctx!.fillRect(p.x, p.y, 2, 2);

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const d = dx * dx + dy * dy;

          if (d < 9000) {
            ctx!.strokeStyle = `rgba(255,122,26,${0.12 * (1 - d / 9000)})`;
            ctx!.beginPath();
            ctx!.moveTo(p.x, p.y);
            ctx!.lineTo(q.x, q.y);
            ctx!.stroke();
          }
        }
      });

      // Olhar
      let tx = mouse.x - cx;
      let ty = mouse.y - cy;
      if (now - mouse.last > 4000) {
        tx = Math.sin(time) * r * 2;
        ty = Math.cos(time * 0.7) * r;
      }

      const dist = Math.hypot(tx, ty) || 1;
      const amount = Math.min(dist, r * 2) / (r * 2);
      gaze.x += (tx / dist * amount - gaze.x) * 0.07;
      gaze.y += (ty / dist * amount - gaze.y) * 0.07;

      // Piscar
      blinkTime += 0.016;
      if (!blinking && blinkTime > 5) blinking = true;
      if (blinking) {
        blink = Math.abs(Math.cos(blinkTime * 3));
        if (blinkTime > 1) {
          blinking = false;
          blink = 1;
          blinkTime = 0;
        }
      }

      // Olho
      ctx!.save();
      ctx!.translate(cx, cy);

      for (let i = 0; i < 3; i++) {
        ctx!.beginPath();
        ctx!.setLineDash(i === 1 ? [4, 8] : [30, 12]);
        ctx!.strokeStyle = `rgba(255,122,26,${0.4 - i * 0.08})`;
        ctx!.lineWidth = 1.5;
        ctx!.arc(0, 0, r * (1.8 + i * 0.25), time * (i % 2 ? -0.2 : 0.2), time * (i % 2 ? -0.2 : 0.2) + Math.PI * 1.65);
        ctx!.stroke();
      }
      ctx!.setLineDash([]);

      const ew = r * 1.65;
      const eh = r * 0.9 * Math.max(blink, 0.025);

      function almond() {
        ctx!.beginPath();
        ctx!.moveTo(-ew, 0);
        ctx!.quadraticCurveTo(0, -eh * 2, ew, 0);
        ctx!.quadraticCurveTo(0, eh * 2, -ew, 0);
        ctx!.closePath();
      }

      almond();
      ctx!.fillStyle = "#080403";
      ctx!.fill();
      ctx!.save();
      almond();
      ctx!.clip();

      const ix = gaze.x * r * 0.65;
      const iy = gaze.y * r * 0.4;
      const iris = r * 0.75;

      const ig = ctx!.createRadialGradient(ix, iy, iris * 0.1, ix, iy, iris);
      ig.addColorStop(0, "#ffcc8a");
      ig.addColorStop(0.45, "#ff7a1a");
      ig.addColorStop(1, "#5a1600");

      ctx!.fillStyle = ig;
      ctx!.beginPath();
      ctx!.arc(ix, iy, iris, 0, Math.PI * 2);
      ctx!.fill();

      ctx!.save();
      ctx!.translate(ix, iy);
      ctx!.rotate(time * 0.2);
      ctx!.strokeStyle = "rgba(255,255,255,0.35)";
      for (let i = 0; i < 50; i++) {
        const a = (i / 50) * Math.PI * 2;
        ctx!.beginPath();
        ctx!.moveTo(Math.cos(a) * iris * 0.35, Math.sin(a) * iris * 0.35);
        ctx!.lineTo(Math.cos(a) * iris * 0.85, Math.sin(a) * iris * 0.85);
        ctx!.stroke();
      }
      ctx!.restore();

      ctx!.fillStyle = "#020202";
      ctx!.beginPath();
      ctx!.arc(ix, iy, iris * 0.32, 0, Math.PI * 2);
      ctx!.fill();

      ctx!.fillStyle = "white";
      ctx!.beginPath();
      ctx!.arc(ix - iris * 0.2, iy - iris * 0.22, iris * 0.07, 0, Math.PI * 2);
      ctx!.fill();

      ctx!.restore();

      ctx!.shadowColor = "#ff7a1a";
      ctx!.shadowBlur = 22;
      ctx!.strokeStyle = "#ff7a1a";
      ctx!.lineWidth = 2;
      almond();
      ctx!.stroke();

      ctx!.restore();
      frame = requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move);
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  return (
    <main className="min-h-screen relative flex flex-col items-center justify-center overflow-hidden bg-[#050403] px-5 py-24 text-white">
      <canvas ref={canvasRef} className="fixed inset-0 w-full h-full pointer-events-none" />
      <div className="fixed inset-0 pointer-events-none bg-gradient-to-b from-transparent via-transparent to-black/70" />

      <header className="absolute top-7 left-0 right-0 text-center z-10">
        <h1 className="text-3xl font-black tracking-[0.18em]">
          ULTRA <span className="text-orange-500">CONNECT.</span>
        </h1>
        <p className="text-[10px] tracking-[0.45em] text-orange-200/50 mt-2">
          ARTIFICIAL INTELLIGENCE
        </p>
      </header>

      <section className="relative z-10 w-full max-w-3xl text-center">
        <div className="mb-7">
          <span className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/5 px-4 py-2 text-[10px] tracking-[0.3em] text-orange-300">
            <span className="h-2 w-2 rounded-full bg-orange-500 animate-pulse" />
            ULTRA AI ONLINE
          </span>
        </div>

        <p className="text-gray-400 mb-8 text-sm md:text-base">
          A tua inteligência artificial. Em que posso ajudar?
        </p>

        <div className="rounded-2xl border border-orange-500/30 bg-[#0c0806]/90 p-4 shadow-[0_0_55px_rgba(255,100,0,0.12)] backdrop-blur-xl">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                create();
              }
            }}
            placeholder="Pergunta qualquer coisa à ULTRA..."
            className="w-full h-36 bg-transparent outline-none resize-none p-3 text-white placeholder:text-gray-600"
          />

          <div className="flex flex-wrap justify-between items-center gap-3 border-t border-orange-500/20 pt-4">
            <span className="text-[10px] tracking-[0.25em] text-orange-400/80">
              POWERED BY ULTRA AI
            </span>
            <button
              onClick={create}
              disabled={loading || !prompt.trim()}
              className="bg-orange-600 hover:bg-orange-500 disabled:opacity-40 px-9 py-3 rounded-xl font-bold text-sm tracking-wider transition-all"
            >
              {loading ? "A PENSAR..." : "CRIAR ✦"}
            </button>
          </div>
        </div>

        {(loading || response) && (
          <div className="mt-7 rounded-2xl border border-orange-500/25 bg-[#0c0806]/95 p-6 text-left backdrop-blur-xl">
            <p className="text-orange-500 font-bold text-xs tracking-widest mb-4">
              ULTRA CONNECT AI
            </p>
            {loading ? (
              <p className="text-orange-300 animate-pulse">A ULTRA está a pensar...</p>
            ) : (
              <pre className="whitespace-pre-wrap break-words font-sans text-gray-200 leading-7 text-sm">
                {response}
              </pre>
            )}
          </div>
        )}
      </section>

      <footer className="absolute bottom-5 z-10 text-gray-600 text-[10px] tracking-[0.3em] text-center">
        ULTRA CONNECT © 2026
      </footer>
    </main>
  );
}
