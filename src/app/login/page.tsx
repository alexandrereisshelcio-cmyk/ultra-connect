"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [register, setRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      if (register) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: name } },
        });

        if (error) throw error;

        if (data.session) {
          router.push("/");
        } else {
          setMessage("Conta criada! Confirma o teu email.");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;
        router.push("/");
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Ocorreu um erro.");
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotPassword() {
    if (!email.trim()) {
      setMessage("Escreve primeiro o teu email.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) throw error;

      setMessage("Enviámos um link de recuperação para o teu email. Verifica a tua caixa de entrada.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Não foi possível enviar o email."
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
          A tua inteligência artificial
        </p>

        <h2 className="mb-5 text-2xl font-bold">
          {register ? "Criar conta" : "Iniciar sessão"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {register && (
            <input
              className="w-full rounded-xl border border-white/10 bg-[#151515] p-4"
              placeholder="O teu nome"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          )}

          <input
            className="w-full rounded-xl border border-white/10 bg-[#151515] p-4"
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            className="w-full rounded-xl border border-white/10 bg-[#151515] p-4"
            type="password"
            placeholder="Palavra-passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
          />

          {!register && (
            <button
              type="button"
              onClick={handleForgotPassword}
              disabled={loading}
              className="w-full text-right text-sm text-orange-400 hover:text-orange-300 disabled:opacity-50"
            >
              Esqueci-me da palavra-passe
            </button>
          )}

          {message && (
            <p className="text-sm text-orange-400">{message}</p>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-orange-500 p-4 font-bold text-black disabled:opacity-50"
            disabled={loading}
          >
            {loading ? "A processar..." : register ? "CRIAR CONTA" : "ENTRAR"}
          </button>
        </form>

        <button
          className="mt-6 w-full text-sm text-orange-500"
          onClick={() => {
            setRegister(!register);
            setMessage("");
          }}
        >
          {register ? "Já tenho conta. Entrar" : "Ainda não tenho conta. Registar"}
        </button>
      </div>
    </main>
  );
}