import OpenAI from "openai";
import { getConfig } from "./db";

export function getLlmClient(): OpenAI {
  const baseURL = getConfig("llm_base_url") || "https://api.openai.com/v1";
  const apiKey = getConfig("llm_api_key") || "sk-placeholder";
  return new OpenAI({ baseURL, apiKey });
}

export function getModel(): string {
  return getConfig("llm_model") || "gpt-4o";
}

export async function chatCompletion(
  systemPrompt: string,
  messages: { role: "user" | "assistant"; content: string }[],
  options?: { temperature?: number; max_tokens?: number }
): Promise<string> {
  const client = getLlmClient();
  const model = getModel();
  const response = await client.chat.completions.create({
    model,
    temperature: options?.temperature ?? 0.7,
    max_tokens: options?.max_tokens ?? 4096,
    messages: [
      { role: "system", content: systemPrompt },
      ...messages,
    ],
  });
  return response.choices[0]?.message?.content || "";
}

export async function chatCompletionJson<T>(
  systemPrompt: string,
  messages: { role: "user" | "assistant"; content: string }[],
  options?: { temperature?: number; max_tokens?: number }
): Promise<T> {
  const text = await chatCompletion(systemPrompt, messages, {
    temperature: options?.temperature ?? 0.3,
    max_tokens: options?.max_tokens ?? 4096,
  });
  const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const jsonStr = jsonMatch ? jsonMatch[1].trim() : text.trim();
  return JSON.parse(jsonStr) as T;
}

// 流式响应函数，返回ReadableStream
export function chatCompletionStream(
  systemPrompt: string,
  messages: { role: "user" | "assistant"; content: string }[],
  options?: { temperature?: number; max_tokens?: number }
): ReadableStream {
  const client = getLlmClient();
  const model = getModel();
  
  return new ReadableStream({
    async start(controller) {
      try {
        const stream = await client.chat.completions.create({
          model,
          temperature: options?.temperature ?? 0.7,
          max_tokens: options?.max_tokens ?? 4096,
          stream: true,
          messages: [
            { role: "system", content: systemPrompt },
            ...messages,
          ],
        });
        
        for await (const chunk of stream) {
          const content = chunk.choices[0]?.delta?.content;
          if (content) {
            // 发送SSE格式数据
            const sseData = `data: ${JSON.stringify({ content })}\n\n`;
            controller.enqueue(new TextEncoder().encode(sseData));
          }
        }
        
        // 发送结束信号
        controller.enqueue(new TextEncoder().encode('data: [DONE]\n\n'));
        controller.close();
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : '流式响应错误';
        const errorData = `data: ${JSON.stringify({ error: errorMessage })}\n\n`;
        controller.enqueue(new TextEncoder().encode(errorData));
        controller.close();
      }
    }
  });
}
