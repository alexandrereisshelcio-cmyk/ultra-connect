
import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "online",
    message: "ULTRA CONNECT AI está ativa!"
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

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Chave Gemini não configurada." },
        { status: 500 }
      );
    }

    const gemini = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          system_instruction: {
            parts: [{
              text: "És a ULTRA CONNECT, uma inteligência artificial independente, inteligente e especializada em programação, tecnologia, criação de sites e negócios digitais. Responde em português, com clareza, e fornece código completo quando solicitado."
            }]
          },
          contents: [
            {
              role: "user",
              parts: [{ text: prompt }]
            }
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 2048
          }
        })
      }
    );

    const data = await gemini.json();

    if (!gemini.ok) {
      console.error("Erro Gemini:", data);
      return NextResponse.json(
        { error: data.error?.message || "Erro ao comunicar com o Gemini." },
        { status: 502 }
      );
    }

    const response = data.candidates?.[0]?.content?.parts
      ?.map((part: { text?: string }) => part.text || "")
      .join("") || "Sem resposta da IA.";

    return NextResponse.json({ response });

  } catch (error) {
    console.error("Erro ULTRA CONNECT:", error);

    return NextResponse.json(
      { error: "Erro interno na API." },
      { status: 500 }
    );
  }
}

