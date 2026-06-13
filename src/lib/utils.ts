import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function scoreColor(score: number): string {
  if (score >= 80) return "text-green-400";
  if (score >= 60) return "text-yellow-400";
  return "text-red-400";
}

export function scoreBg(score: number): string {
  if (score >= 80) return "bg-green-500/20";
  if (score >= 60) return "bg-yellow-500/20";
  return "bg-red-500/20";
}

export function severityColor(severity: number): string {
  if (severity >= 4) return "bg-red-500/20 text-red-400";
  if (severity >= 3) return "bg-yellow-500/20 text-yellow-400";
  return "bg-blue-500/20 text-blue-400";
}

// SSE流处理工具函数
export async function* processSSEStream(response: Response): AsyncGenerator<string, void, unknown> {
  const reader = response.body?.getReader();
  if (!reader) throw new Error("无法读取响应流");
  
  const decoder = new TextDecoder();
  let fullText = "";
  let streamDone = false;
  
  while (!streamDone) {
    const { done, value } = await reader.read();
    if (done) break;
    
    const chunk = decoder.decode(value);
    const lines = chunk.split('\n');
    
    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const data = line.slice(6);
        if (data === '[DONE]') {
          streamDone = true;
          break;
        }
        
        try {
          const parsed = JSON.parse(data);
          if (parsed.content) {
            fullText += parsed.content;
            yield fullText;
          }
          if (parsed.error) {
            throw new Error(parsed.error);
          }
        } catch (e) {
          // 忽略解析错误，可能是不完整的JSON
        }
      }
    }
  }
  
  // 返回最终的完整文本
  yield fullText;
}

// 解析SSE流中的JSON结果
export function parseSSEJsonResult(fullText: string): any {
  const jsonMatch = fullText.match(/```(?:json)?\s*([\s\S]*?)```/);
  const jsonStr = jsonMatch ? jsonMatch[1].trim() : fullText.trim();
  return JSON.parse(jsonStr);
}
