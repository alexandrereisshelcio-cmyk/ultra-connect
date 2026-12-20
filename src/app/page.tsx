
"use client";

import { useEffect, useRef, useState } from "react";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function create() {
    const question = prompt.trim();
    if (!question || loading) return;

    setPrompt("");
    setMessages((prev) => [...prev, { role: "user", content: question }]);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: question }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Erro na ULTRA.");

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.response || "A ULTRA não devolveu uma resposta.",
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: error instanceof Error ? error.message : "Erro de ligação.",
        },
      ]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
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

    const particles: { x: number; y: number; vx: number; vy: number }[] = [];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas!.width = w * dpr;
      canvas!.height = h * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      particles.length = 0;
      for (let i = 0; i < 45; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
        });
      }
    }

    function draw() {
      time += 0.012;
      ctx!.clearRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h * 0.32;
      const r = Math.min(w, h) * 0.15;

      const glow = ctx!.createRadialGradient(cx, cy, 0, cx, cy, r * 4);
      glow.addColorStop(0, "rgba(0,180,255,0.20)");
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx!.fillStyle = glow;
      ctx!.fillRect(0, 0, w, h);

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;

        ctx!.fillStyle = "rgba(60,220,255,0.7)";
        ctx!.fillRect(p.x, p.y, 2, 2);
      });

      ctx!.save();
      ctx!.translate(cx, cy);

      for (let i = 0; i < 3; i++) {
        ctx!.beginPath();
        ctx!.setLineDash(i === 1 ? [5, 9] : [25, 12]);
        ctx!.strokeStyle = `rgba(0,210,255,${0.35 - i * 0.07})`;
        ctx!.lineWidth = 1.5;
        ctx!.arc(0, 0, r * (1.8 + i * 0.25), time * 0.2, time * 0.2 + Math.PI * 1.65);
        ctx!.stroke();
      }
      ctx!.setLineDash([]);

      const globeR = r * 1.25;
      const sphere = ctx!.createRadialGradient(
        -globeR * 0.35, -globeR * 0.4, globeR * 0.05,
        0, 0, globeR
      );
      sphere.addColorStop(0, "#287eb8");
      sphere.addColorStop(0.55, "#07345e");
      sphere.addColorStop(1, "#010817");

      ctx!.shadowColor = "#00cfff";
      ctx!.shadowBlur = 35;
      ctx!.beginPath();
      ctx!.arc(0, 0, globeR, 0, Math.PI * 2);
      ctx!.fillStyle = sphere;
      ctx!.fill();

      ctx!.save();
      ctx!.beginPath();
      ctx!.arc(0, 0, globeR, 0, Math.PI * 2);
      ctx!.clip();

      ctx!.strokeStyle = "rgba(55,225,255,0.65)";
      ctx!.lineWidth = 1.2;

      for (let lat = -0.8; lat <= 0.8; lat += 0.2) {
        const y = lat * globeR;
        const width = Math.sqrt(globeR * globeR - y * y);
        ctx!.beginPath();
        ctx!.ellipse(0, y, width, globeR * 0.13, 0, 0, Math.PI * 2);
        ctx!.stroke();
      }

      for (let lon = 0; lon < Math.PI; lon += Math.PI / 8) {
        ctx!.beginPath();
        ctx!.ellipse(
          0, 0,
          Math.max(2, globeR * Math.abs(Math.cos(lon + time * 0.15))),
          globeR,
          0, 0, Math.PI * 2
        );
        ctx!.stroke();
      }

      for (let i = 0; i < 65; i++) {
        const angle = i * 2.399;
        const distance = globeR * Math.sqrt((i + 1) / 65);
        const x = Math.cos(angle + time * 0.08) * distance;
        const y = Math.sin(angle) * distance * 0.8;

        ctx!.beginPath();
        ctx!.arc(x, y, 1.5, 0, Math.PI * 2);
        ctx!.fillStyle = "#8dfaff";
        ctx!.fill();
      }

      ctx!.restore();

      ctx!.beginPath();
      ctx!.arc(0, 0, globeR, 0, Math.PI * 2);
      ctx!.strokeStyle = "#36eaff";
      ctx!.lineWidth = 2;
      ctx!.shadowBlur = 25;
      ctx!.stroke();

      ctx!.restore();

      frame = requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener("resize", resize);
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <main className="h-screen relative flex flex-col overflow-hidden bg-[#080b12] text-white">
      <canvas
        ref={canvasRef}
        className="fixed inset-0 w-full h-full pointer-events-none opacity-40"
      />

      <div className="fixed inset-0 pointer-events-none bg-gradient-to-b from-transparent via-[#080b12]/40 to-[#080b12]" />

      <header className="relative z-20 h-[68px] shrink-0 flex items-center justify-between px-5 md:px-8 border-b border-white/[0.07] bg-[#080b12]/80 backdrop-blur-xl">
        <div>
          <h1 className="text-lg font-black tracking-[0.12em]">
            ULTRA <span className="text-cyan-400">CONNECT.</span>
          </h1>
          <p className="text-[8px] tracking-[0.3em] text-cyan-200/40">
            ARTIFICIAL INTELLIGENCE
          </p>
        </div>

        <div className="flex items-center gap-2 text-[10px] text-gray-400">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          ONLINE
        </div>
      </header>

      <section className="relative z-10 flex-1 min-h-0 overflow-y-auto">
        {messages.length === 0 ? (
          <div className="min-h-full flex flex-col items-center justify-center text-center px-5 pb-10">
            <div className="mb-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/5 px-4 py-2 text-[9px] tracking-[0.3em] text-cyan-300">
                <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
                ULTRA AI ONLINE
              </span>
            </div>

            <h2 className="text-3xl md:text-5xl font-semibold tracking-tight">
              Em que posso <span className="text-cyan-400">ajudar?</span>
            </h2>

            <p className="mt-4 text-sm text-gray-400 max-w-md">
              Pergunta, aprende, cria e descobre novas possibilidades com a ULTRA.
            </p>
          </div>
        ) : (
          <div className="w-full max-w-3xl mx-auto px-4 md:px-6 py-8 space-y-9">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex gap-4 ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {message.role === "assistant" && (
                  <div className="shrink-0 w-8 h-8 rounded-full bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-300 text-xs font-black">
                    U
                  </div>
                )}

                <div
                  className={`max-w-[85%] md:max-w-[80%] ${
                    message.role === "user"
                      ? "rounded-3xl bg-[#202b3b] px-5 py-3"
                      : "pt-1"
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words text-[14px] md:text-[15px] leading-7 text-gray-200">
                    {message.content}
                  </p>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-full bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-300 text-xs font-black">
                  U
                </div>
                <p className="text-sm text-cyan-300 animate-pulse">
                  A ULTRA está a pensar...
                </p>
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        )}
      </section>

      <div className="relative z-20 shrink-0 w-full max-w-3xl mx-auto px-4 pb-3 pt-3">
        <div className="rounded-[28px] border border-white/10 bg-[#171d28] shadow-[0_0_35px_rgba(0,180,255,0.08)] focus-within:border-cyan-500/40 transition-colors">
          <textarea
            ref={inputRef}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                create();
              }
            }}
            placeholder="Pergunta qualquer coisa à ULTRA..."
            rows={2}
            className="w-full max-h-36 min-h-[65px] bg-transparent outline-none resize-none px-5 pt-5 text-sm text-white placeholder:text-gray-500"
          />

          <div className="flex items-center justify-between px-3 pb-3">
            <button
              type="button"
              title="Anexar ficheiro (em breve)"
              className="w-9 h-9 rounded-full border border-white/10 text-gray-400 hover:text-white hover:bg-white/5 text-xl"
            >
              +
            </button>

            <button
              onClick={create}
              disabled={loading || !prompt.trim()}
              className="w-10 h-10 flex items-center justify-center rounded-full bg-cyan-500 hover:bg-cyan-400 disabled:opacity-30 disabled:cursor-not-allowed text-black text-xl font-bold transition"
            >
              ↑
            </button>
          </div>
        </div>

        <p className="text-center text-[10px] text-gray-600 mt-3">
          A ULTRA CONNECT pode cometer erros. Confirma informações importantes.
        </p>
      </div>

      <footer className="relative z-20 text-center pb-2 text-gray-600 text-[9px] tracking-[0.2em] shrink-0">
        ULTRA CONNECT © 2026
      </footer>
    </main>
  );
}
