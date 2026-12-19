
"use client";

import { useState } from "react";

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);

  async function create() {
    if (!prompt.trim() || loading) return;

    setLoading(true);
    setResponse("");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt }),
      });

      const text = await res.text();

      if (!text) {
        throw new Error("O servidor não enviou nenhuma resposta.");
      }

      let data;

      try {
        data = JSON.parse(text);
      } catch {
        throw new Error("Resposta inválida do servidor. Verifica o terminal.");
      }

      if (!res.ok) {
        throw new Error(data.error || "Erro na inteligência artificial.");
      }

      setResponse(data.response || "A ULTRA não devolveu uma resposta.");
    } catch (error) {
      setResponse(
        error instanceof Error
          ? error.message
          : "Não foi possível ligar à ULTRA CONNECT."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-5 py-24 text-white relative overflow-hidden">

      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_20%,rgba(255,100,0,0.25),transparent_45%)]" />

      <header className="absolute top-8 text-center z-10">
        <h1 className="text-3xl font-black tracking-widest">
          ULTRA <span className="text-orange-500">CONNECT.</span>
        </h1>
        <p className="text-xs tracking-[0.4em] text-gray-400 mt-2">
          ARTIFICIAL INTELLIGENCE
        </p>
      </header>

      <section className="relative z-10 w-full max-w-3xl text-center">

        <p className="text-orange-500 tracking-[0.4em] text-xs mb-5">
          YOUR AI CREATIVE ASSISTANT
        </p>

        <h2 className="text-4xl md:text-6xl font-black mb-5">
          O QUE VAMOS
          <span className="block text-orange-500">CRIAR HOJE?</span>
        </h2>

        <p className="text-gray-400 mb-8">
          Escreve a tua ideia. A ULTRA está pronta para ajudar.
        </p>

        <div className="bg-black/80 border border-orange-500/40 rounded-2xl p-4 shadow-[0_0_40px_rgba(255,100,0,0.12)]">

          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                create();
              }
            }}
            placeholder="O que queres criar hoje?"
            className="w-full h-36 bg-transparent outline-none resize-none p-3 text-white"
          />

          <div className="flex justify-between items-center border-t border-orange-500/20 pt-4">

            <span className="text-xs text-orange-400">
              ULTRA AI ENGINE
            </span>

            <button
              onClick={create}
              disabled={loading || !prompt.trim()}
              className="bg-orange-600 hover:bg-orange-500 disabled:opacity-40 px-8 py-3 rounded-xl font-bold transition"
            >
              {loading ? "A PENSAR..." : "CRIAR ✦"}
            </button>

          </div>
        </div>

        {(loading || response) && (
          <div className="mt-8 bg-black/80 border border-orange-500/30 rounded-2xl p-6 text-left">
            <p className="text-orange-500 font-bold text-xs mb-4">
              ULTRA CONNECT AI
            </p>

            {loading ? (
              <p className="text-orange-300 animate-pulse">
                A ULTRA está a pensar...
              </p>
            ) : (
              <pre className="whitespace-pre-wrap break-words font-sans text-gray-200 leading-7">
                {response}
              </pre>
            )}
          </div>
        )}

      </section>

      <footer className="absolute bottom-5 text-gray-500 text-xs tracking-widest text-center">
        ULTRA CONNECT © 2026
      </footer>

    </main>
  );
}
