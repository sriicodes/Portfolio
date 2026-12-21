
import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { portfolioContext } from "@/lib/portfolio-context";

const apiKey = process.env.GEMINI_API_KEY;

const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

const model =
  process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

type ChatMessage = {
  role: "user" | "model";
  content: string;
};

export async function POST(request: NextRequest) {
  try {
    if (!ai) {
      return NextResponse.json(
        { error: "Gemini API key is not configured." },
        { status: 500 }
      );
    }

    const body = await request.json();
    const messages = body.messages;
    const responseMode =
      body.responseMode === "Fast" ? "Fast" : "High";

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Please provide a message." },
        { status: 400 }
      );
    }

    const history: ChatMessage[] = messages
      .filter(
        (message: any) =>
          ["user", "model"].includes(message.role) &&
          typeof message.content === "string" &&
          message.content.trim().length > 0 &&
          message.content.length <= 3000
      )
      .slice(-6)
      .map((message: any) => ({
        role: message.role,
        content: message.content.trim(),
      }));

    if (
      history.length === 0 ||
      history[history.length - 1].role !== "user"
    ) {
      return NextResponse.json(
        { error: "A valid user message is required." },
        { status: 400 }
      );
    }

    const result = await ai.models.generateContentStream({
      model,
      contents: history.map((message) => ({
        role: message.role,
        parts: [{ text: message.content }],
      })),
      config: {
        systemInstruction: `${portfolioContext}

Response style requirements:
- Answer in concise bullet points by default.
- Use one short opening sentence only when helpful.
- Keep each bullet compact and focused on one fact.
- Avoid large blank gaps and unnecessary paragraph spacing.
- Use short headings only when genuinely needed.
- Do not invent experience, project details, metrics, or links.
- For simple questions, give a brief direct answer.`,
        temperature: responseMode === "Fast" ? 0.35 : 0.5,
        maxOutputTokens:
          responseMode === "Fast" ? 350 : 900,
      },
    });

    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of result) {
            const text = chunk.text;

            if (text) {
              controller.enqueue(encoder.encode(text));
            }
          }

          controller.close();
        } catch (error) {
          console.error("Gemini streaming error:", error);
          controller.error(error);
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Gemini API error:", error);

    return NextResponse.json(
      {
        error: "Unable to generate a response. Please try again.",
      },
      { status: 500 }
    );
  }
}
