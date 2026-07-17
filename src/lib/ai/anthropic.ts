import type { AIProvider, CompleteParams } from "./types";

/**
 * Anthropic provider implemented via direct fetch (no extra SDK dependency).
 * Uses the Messages API with SSE streaming.
 */
export function createAnthropicProvider(): AIProvider {
  const apiKey = process.env.ANTHROPIC_API_KEY ?? "";
  const model = process.env.ANTHROPIC_MODEL ?? "claude-3-5-sonnet-latest";
  const base = "https://api.anthropic.com/v1/messages";

  function toAnthropic({ system, messages }: CompleteParams) {
    const sys = system ?? "";
    const conv = messages
      .filter((m) => m.role !== "system")
      .map((m) => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: m.content,
      }));
    return { sys, conv };
  }

  return {
    id: "anthropic",
    label: "Anthropic",
    async complete({ system, messages, options }: CompleteParams) {
      const { sys, conv } = toAnthropic({ system, messages });
      const res = await fetch(base, {
        method: "POST",
        headers: {
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          model,
          system: sys,
          messages: conv,
          max_tokens: options?.maxTokens ?? 1500,
          temperature: options?.temperature ?? 0.7,
        }),
      });
      if (!res.ok) {
        const err = await res.text();
        throw new Error(`Anthropic error ${res.status}: ${err}`);
      }
      const data = (await res.json()) as {
        content: { type: string; text: string }[];
      };
      return data.content.map((c) => c.text).join("");
    },
    async *stream({ system, messages, options }: CompleteParams) {
      const { sys, conv } = toAnthropic({ system, messages });
      const res = await fetch(base, {
        method: "POST",
        headers: {
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          model,
          system: sys,
          messages: conv,
          max_tokens: options?.maxTokens ?? 1500,
          temperature: options?.temperature ?? 0.7,
          stream: true,
        }),
      });
      if (!res.ok || !res.body) {
        throw new Error(`Anthropic stream error ${res.status}`);
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data:")) continue;
          const payload = line.slice(5).trim();
          if (!payload || payload === "[DONE]") continue;
          try {
            const json = JSON.parse(payload);
            if (
              json.type === "content_block_delta" &&
              json.delta?.type === "text_delta"
            ) {
              yield json.delta.text as string;
            }
          } catch {
            /* ignore keep-alive / partial */
          }
        }
      }
    },
  };
}
