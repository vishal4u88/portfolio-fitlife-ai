import OpenAI from "openai";
import type { AIProvider, CompleteParams } from "./types";

export function createOpenAIProvider(): AIProvider {
  const apiKey = process.env.OPENAI_API_KEY ?? "";
  const model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";
  const client = new OpenAI({ apiKey, timeout: 60_000 });

  return {
    id: "openai",
    label: "OpenAI",
    async complete({ system, messages, options }: CompleteParams) {
      const chatMessages = [
        ...(system ? [{ role: "system" as const, content: system }] : []),
        ...messages.map((m) => ({ role: m.role, content: m.content })),
      ];
      const res = await client.chat.completions.create({
        model,
        temperature: options?.temperature ?? 0.7,
        max_tokens: options?.maxTokens ?? 1500,
        messages: chatMessages as OpenAI.Chat.Completions.ChatCompletionMessageParam[],
      });
      return res.choices[0]?.message?.content ?? "";
    },
    async *stream({ system, messages, options }: CompleteParams) {
      const chatMessages = [
        ...(system ? [{ role: "system" as const, content: system }] : []),
        ...messages.map((m) => ({ role: m.role, content: m.content })),
      ];
      const res = await client.chat.completions.create({
        model,
        temperature: options?.temperature ?? 0.7,
        max_tokens: options?.maxTokens ?? 1500,
        stream: true,
        messages: chatMessages as OpenAI.Chat.Completions.ChatCompletionMessageParam[],
      });
      for await (const chunk of res) {
        const delta = chunk.choices[0]?.delta?.content;
        if (delta) yield delta;
      }
    },
  };
}
