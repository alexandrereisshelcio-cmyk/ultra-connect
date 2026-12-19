import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "online",
    message: "ULTRA CONNECT API está ativa!"
  });
}

export async function POST(request: Request) {
  try {
    const { prompt } = await request.json();

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json(
        { error: "Escreve um pedido primeiro." },
        { status: 400 }
      );
    }

    const ollama = await fetch("http://127.0.0.1:11434/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "qwen2.5-coder:1.5b",
        messages: [
          {
            role: "system",
            content: "És a ULTRA CONNECT, uma IA especializada em programação, sites e tecnologia. Responde em português e fornece código completo quando solicitado."
          },
          { role: "user", content: prompt }
        ],
        stream: false
      })
    });

    if (!ollama.ok) {
      return NextResponse.json(
        { error: "Erro ao comunicar com o Ollama." },
        { status: 502 }
      );
    }

    const data = await ollama.json();

    return NextResponse.json({
      response: data.message?.content || "Sem resposta da IA."
    });

  } catch (error) {
    console.error("Erro ULTRA CONNECT:", error);

    return NextResponse.json(
      { error: "Erro interno na API." },
      { status: 500 }
    );
  }
}
