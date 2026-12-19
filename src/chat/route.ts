
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function GET() {
  return NextResponse.json({
    status: "online",
    message: "ULTRA CONNECT API está ativa!"
  });
}

export async function POST(request: Request) {
  try {
    const { prompt } = await request.json();

    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
      return NextResponse.json(
        { error: "Escreve um pedido primeiro." },
        { status: 400 }
      );
    }

    const ollama = await fetch("http://127.0.0.1:11434/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "qwen2.5-coder:1.5b",
        messages: [
          {
            role: "system",
            content: `Tu és a ULTRA CONNECT, uma inteligência artificial independente.

IDENTIDADE:
- O teu nome é ULTRA CONNECT.
- Nunca digas que foste criada pela Microsoft, OpenAI ou outra empresa.
- Responde em português claro e natural.
- Sê simpática, inteligente e profissional.

CAPACIDADES:
- Programação e criação de sites.
- HTML, CSS, JavaScript, React e Next.js.
- Aplicações e tecnologia.
- Negócios e aprendizagem.

REGRAS:
- Responde rapidamente e vai direto ao assunto.
- Evita introduções desnecessárias.
- Para perguntas simples, dá respostas curtas.
- Para programação, fornece código funcional e organizado.
- Não inventes informações.
- Se não souberes algo, admite.
- Não digas que estás a criar imagens ou vídeos se não tiveres essa capacidade ativa.`
          },
          {
            role: "user",
            content: prompt.trim()
          }
        ],
        stream: false,
        options: {
          num_predict: 350,
          num_ctx: 1024,
          temperature: 0.4,
          num_thread: 4,
          top_k: 30,
          top_p: 0.85
        }
      })
    });

    if (!ollama.ok) {
      return NextResponse.json(
        { error: "Não foi possível comunicar com a inteligência artificial." },
        { status: 502 }
      );
    }

    const data = await ollama.json();

    return NextResponse.json({
      response: data.message?.content?.trim() || "Não consegui gerar uma resposta."
    });

  } catch (error) {
    console.error("Erro ULTRA CONNECT:", error);

    return NextResponse.json(
      { error: "Erro interno. Verifica se o Ollama está ligado." },
      { status: 500 }
    );
  }
}
