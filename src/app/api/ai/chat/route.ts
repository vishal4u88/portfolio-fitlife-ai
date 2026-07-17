import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getAIProvider } from "@/lib/ai/providers";
import { SYSTEM_COACH } from "@/lib/ai/prompts";
import { chatSchema } from "@/lib/validations";
import type { ChatMessage } from "@/lib/types";

export const maxDuration = 60;

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
    });
  }
  const userId = session.user.id;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON" }), {
      status: 400,
    });
  }

  const parsed = chatSchema.safeParse(body);
  if (!parsed.success) {
    return new Response(JSON.stringify({ error: "Invalid message" }), {
      status: 422,
    });
  }
  const { conversationId, message } = parsed.data;

  // Resolve conversation
  let conversation;
  if (conversationId) {
    conversation = await prisma.conversation.findFirst({
      where: { id: conversationId, userId },
      include: {
        messages: { orderBy: { createdAt: "asc" }, take: 20 },
      },
    });
  }
  if (!conversation) {
    conversation = await prisma.conversation.create({
      data: { userId, title: message.slice(0, 40) },
      include: { messages: { orderBy: { createdAt: "asc" }, take: 20 } },
    });
  }

  // Persist user message
  await prisma.message.create({
    data: { conversationId: conversation.id, role: "USER", content: message },
  });

  // Build history for the model
  const history: ChatMessage[] = (conversation.messages ?? []).map((m) => ({
    role: m.role.toLowerCase() as ChatMessage["role"],
    content: m.content,
  }));
  history.push({ role: "user", content: message });

  const provider = getAIProvider();

  const encoder = new TextEncoder();
  let full = "";

  const stream = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of provider.stream({
          system: SYSTEM_COACH,
          messages: history,
          options: { temperature: 0.7, maxTokens: 1200 },
        })) {
          full += chunk;
          controller.enqueue(encoder.encode(chunk));
        }
      } catch (err) {
        const msg = `\n\n_(AI error: ${err instanceof Error ? err.message : "unknown"})_`;
        full += msg;
        controller.enqueue(encoder.encode(msg));
      } finally {
        // Persist assistant message
        await prisma.message
          .create({
            data: {
              conversationId: conversation!.id,
              role: "ASSISTANT",
              content: full,
            },
          })
          .catch(() => {});
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Conversation-Id": conversation.id,
    },
  });
}
