type Provider = { label: string; url: string; key?: string; model: string; extra?: object };

type Name = "large" | "small" | "gemini";

// All have a free tier and accept the same request format. Groq counts each model's daily
// limit separately, so the smaller one still answers when the larger one is used up.
function providers(): Record<Name, Provider> {
  const groq = {
    url: process.env.GROQ_URL ?? "https://api.groq.com/openai/v1/chat/completions",
    key: process.env.GROQ_API_KEY,
    extra: { reasoning_effort: "low" },
  };
  return {
    large: { ...groq, label: "gpt-oss-120b on Groq", model: "openai/gpt-oss-120b" },
    small: { ...groq, label: "gpt-oss-20b on Groq", model: "openai/gpt-oss-20b" },
    gemini: {
      label: "Gemini 3.5 Flash-Lite",
      url:
        process.env.GEMINI_URL ??
        "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
      key: process.env.GEMINI_API_KEY,
      model: "gemini-3.5-flash-lite",
      extra: { reasoning_effort: "low" },
    },
  };
}

type Task<T> = {
  /** Used for the schema and in the log. */
  name: string;
  /** Which models to try, best for this task first. */
  order: Name[];
  system: string;
  user: string;
  schema: object;
  maxTokens: number;
  timeoutMs: number;
  parse: (content: unknown) => T;
};

async function ask<T>(provider: Provider, task: Task<T>) {
  const response = await fetch(provider.url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${provider.key}` },
    signal: AbortSignal.timeout(task.timeoutMs),
    body: JSON.stringify({
      model: provider.model,
      temperature: 0,
      max_completion_tokens: task.maxTokens,
      ...provider.extra,
      messages: [
        { role: "system", content: task.system },
        { role: "user", content: task.user },
      ],
      response_format: {
        type: "json_schema",
        json_schema: { name: task.name, strict: true, schema: task.schema },
      },
    }),
  });
  if (!response.ok) throw new Error(`status ${response.status}`);
  const body = await response.json();
  return task.parse(body?.choices?.[0]?.message?.content);
}

/** Asks each provider in turn. Returns null when none of them gives a usable answer. */
export async function askModels<T>(task: Task<T>) {
  const all = providers();
  for (const provider of task.order.map((name) => all[name])) {
    if (!provider.key) continue;
    try {
      return { draft: await ask(provider, task), model: provider.label };
    } catch (error) {
      // Never log what the visitor wrote.
      const reason = error instanceof Error ? error.message : "unknown error";
      console.warn(`${task.name}: ${provider.label} failed (${reason})`);
    }
  }
  return null;
}

/** Reads JSON from a model. The original error quotes the reply, which could contain the visitor's text. */
export function readJson(content: unknown): unknown {
  try {
    return JSON.parse(String(content));
  } catch {
    throw new Error("reply was not valid JSON");
  }
}
