"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function ResetPasswordPage() {
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    if (password.length < 6) {
      setMessage("A palavra-passe deve ter pelo menos 6 caracteres.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("As palavras-passe não coincidem.");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({ password });

      if (error) throw error;

      setMessage("Palavra-passe atualizada com sucesso!");

      setTimeout(() => router.push("/login"), 2000);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Não foi possível atualizar a palavra-passe."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#050505] text-white flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-orange-500/20 bg-[#0b0b0b] p-8">
        <h1 className="mb-2 text-center text-3xl font-black tracking-widest text-orange-500">
          ULTRA CONNECT
        </h1>

        <p className="mb-8 text-center text-sm text-gray-400">
          Recuperação de conta
        </p>

        <h2 className="mb-5 text-2xl font-bold">
          Criar nova palavra-passe
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            placeholder="Nova palavra-passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
            className="w-full rounded-xl border border-white/10 bg-[#151515] p-4"
          />

          <input
            type="password"
            placeholder="Confirmar palavra-passe"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            minLength={6}
            required
            className="w-full rounded-xl border border-white/10 bg-[#151515] p-4"
          />

          {message && (
            <p className="text-sm text-orange-400">{message}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-orange-500 p-4 font-bold text-black disabled:opacity-50"
          >
            {loading ? "A atualizar..." : "GUARDAR NOVA PALAVRA-PASSE"}
          </button>
        </form>
      </div>
    </main>
  );
}