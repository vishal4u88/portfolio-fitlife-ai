import type { AIProvider } from "./types";
import { createOpenAIProvider } from "./openai";
import { createAnthropicProvider } from "./anthropic";
import { createMockProvider } from "./mock";

let cached: AIProvider | null = null;

/**
 * Returns the configured AI provider. Selection is driven by the
 * AI_PROVIDER env var ("openai" | "anthropic" | "mock").
 * Switching providers requires no changes anywhere else in the app.
 */
export function getAIProvider(): AIProvider {
  if (cached) return cached;
  const id = (process.env.AI_PROVIDER ?? "openai").toLowerCase();
  switch (id) {
    case "anthropic":
      cached = createAnthropicProvider();
      break;
    case "mock":
      cached = createMockProvider();
      break;
    case "openai":
    default:
      cached = createOpenAIProvider();
      break;
  }
  return cached;
}

export function getProviderInfo(): { id: string; label: string } {
  const p = getAIProvider();
  return { id: p.id, label: p.label };
}
