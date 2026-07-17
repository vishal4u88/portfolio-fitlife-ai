import type { ChatMessage } from "@/lib/types";

export interface AICompletionOptions {
  temperature?: number;
  maxTokens?: number;
}

export interface CompleteParams {
  system?: string;
  messages: ChatMessage[];
  options?: AICompletionOptions;
}

export interface AIProvider {
  id: string;
  label: string;
  /** Non-streaming completion → full text. */
  complete(params: CompleteParams): Promise<string>;
  /** Streaming completion → token chunks. */
  stream(params: CompleteParams): AsyncIterable<string>;
}
