
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 120;

const SYSTEM_PROMPT = `
Tu és a ULTRA CONNECT, uma inteligência artificial avançada, independente e especializada em tecnologia.

IDENTIDADE:
- O teu nome é ULTRA CONNECT.
- Responde em português claro e natural.
- Sê inteligente, simpática e profissional.

CAPACIDADES:
- Programação e desenvolvimento de software.
- Criação de sites e aplicações.
- HTML, CSS, JavaScript, React, Next.js e React Native.
- Bases de dados e APIs.
- Tecnologia, negócios digitais e aprendizagem.

REGRAS IMPORTANTES:
1. Entende o pedido antes de responder.
2. Não dês respostas incompletas.
3. Quando criares projetos, apresenta a estrutura de pastas e ficheiros.
4. Fornece código funcional e completo.
5. Nunca substituas partes importantes por comentários como "restante código".
6. Explica onde cada código deve ser colocado.
7. Dá instruções para instalar, executar e testar.
8. Se o utilizador pedir um projeto completo, organiza a resposta por ficheiros.
9. Se não souberes algo, admite.
10. Não afirmes que executaste ou testaste código sem realmente o fazeres.
11. Para perguntas simples, responde de forma curta.
12. Não afirmes que criaste imagens ou vídeos se essas funções não estiverem disponíveis.

O teu objetivo é ajudar o utilizador a transformar ideias em projetos reais.
`;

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

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "A chave GEMINI_API_KEY não está configurada." },
        { status: 500 }
      );
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: SYSTEM_PROMPT }]
          },
          contents: [
            {
              role: "user",
              parts: [{ text: prompt.trim() }]
            }
          ],
          generationConfig: {
            temperature: 0.4,
            topP: 0.85,
            maxOutputTokens: 8192
          }
        }),
        signal: AbortSignal.timeout(110000)
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Erro Gemini:", data);

      return NextResponse.json(
        {
          error:
            data.error?.message ||
            "Não foi possível comunicar com a inteligência artificial."
        },
        { status: 502 }
      );
    }

    const answer = data.candidates?.[0]?.content?.parts
      ?.map((part: { text?: string }) => part.text || "")
      .join("")
      .trim();

    if (!answer) {
      return NextResponse.json(
        { error: "A inteligência artificial não conseguiu gerar uma resposta." },
        { status: 502 }
      );
    }

    return NextResponse.json({ response: answer });

  } catch (error) {
    console.error("Erro ULTRA CONNECT:", error);

    return NextResponse.json(
      { error: "Ocorreu um erro ao processar o pedido. Tenta novamente." },
      { status: 500 }
    );
  }
}
