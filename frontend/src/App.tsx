import { useMemo, useState } from "react";

type Company = "openai" | "anthropic" | "deepseek" | "google" | "minimax" | "moonshot" | "xai";

const COMPANY_LABELS: Record<Company, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  deepseek: "DeepSeek",
  google: "Google",
  minimax: "MiniMax",
  moonshot: "Moonshot",
  xai: "X AI",
};

const COMPANY_MODELS: Record<Company, string[]> = {
  openai: ["gpt-5.2"],
  anthropic: ["anthropic/claude-sonnet-4.5"],
  deepseek: ["deepseek/deepseek-v3.2"],
  google: ["google/gemini-3-flash-preview", "google/gemini-3.1-pro-preview"],
  minimax: ["minimax/minimax-m2.1"],
  moonshot: ["moonshotai/kimi-k2.5"],
  xai: ["x-ai/grok-4"],
};

export default function App() {
  const [company, setCompany] = useState<Company>("openai");
  const [baseUrl, setBaseUrl] = useState("");
  const [model, setModel] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [prompt, setPrompt] = useState("");
  const [temperature, setTemperature] = useState(1);
  const [maxTokens, setMaxTokens] = useState(512);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState("");

  const modelOptions = COMPANY_MODELS[company];

  const canGenerate = useMemo(() => {
    return (
      !loading &&
      company.length > 0 &&
      baseUrl.trim().length > 0 &&
      model.trim().length > 0 &&
      apiKey.trim().length > 0 &&
      prompt.trim().length > 0 &&
      maxTokens > 0
    );
  }, [apiKey, baseUrl, company, loading, maxTokens, model, prompt]);

  async function onGenerate() {
    if (!canGenerate) return;

    setLoading(true);
    setError(null);
    setOutput("");

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          baseUrl: baseUrl.trim(),
          model: model.trim(),
          apiKey,
          prompt,
          temperature,
          maxTokens,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.detail || "Request failed");
      }

      setOutput(data?.text ?? "");
    } catch (e) {
      const message = e instanceof Error ? e.message : "Request failed";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-950 to-indigo-950 text-slate-100">
      <div className="mx-auto max-w-5xl px-4 py-10">
        <header className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">AI Jaeger</h1>
          <p className="mt-2 text-slate-300">
            Prompt to response across OpenAI and Anthropic.
          </p>
        </header>

        <div className="flex flex-col gap-4 lg:flex-row">
          <section className="w-full rounded-2xl border border-slate-800 bg-slate-950/50 p-6 lg:w-2/5">
            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Company
                </label>
                <select
                  className="w-full rounded-lg border border-slate-800 bg-slate-900/40 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  value={company}
                  onChange={(e) => {
                    const next = e.target.value as Company;
                    setCompany(next);
                    setModel(COMPANY_MODELS[next][0] ?? "");
                  }}
                >
                  {(
                    Object.keys(COMPANY_LABELS) as Array<keyof typeof COMPANY_LABELS>
                  ).map((k) => (
                    <option key={k} value={k}>
                      {COMPANY_LABELS[k]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Base URL
                </label>
                <input
                  className="w-full rounded-lg border border-slate-800 bg-slate-900/40 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  placeholder="e.g. https://api.ai.kodekloud.com/v1"
                  autoComplete="off"
                />
                <p className="mt-2 text-xs text-slate-400">
                  Use your gateway Base URL (example: https://api.ai.kodekloud.com/v1).
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Model
                </label>
                <select
                  className="w-full rounded-lg border border-slate-800 bg-slate-900/40 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                >
                  {modelOptions.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  API key
                </label>
                <input
                  className="w-full rounded-lg border border-slate-800 bg-slate-900/40 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  type="password"
                  placeholder="Paste API key"
                  autoComplete="off"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Temperature: {temperature.toFixed(1)}
                  </label>
                  <input
                    className="w-full"
                    type="range"
                    min={0}
                    max={2}
                    step={0.1}
                    value={temperature}
                    onChange={(e) => setTemperature(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Max tokens
                  </label>
                  <input
                    className="w-full rounded-lg border border-slate-800 bg-slate-900/40 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                    type="number"
                    min={1}
                    max={8192}
                    value={maxTokens}
                    onChange={(e) => setMaxTokens(Number(e.target.value))}
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Prompt
                </label>
                <textarea
                  className="min-h-36 w-full resize-y rounded-lg border border-slate-800 bg-slate-900/40 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Write your prompt here..."
                />
              </div>

              <button
                className="w-full rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                onClick={onGenerate}
                disabled={!canGenerate}
              >
                {loading ? "Generating..." : "Generate"}
              </button>

              {error ? (
                <div className="rounded-lg border border-red-900 bg-red-950/30 px-3 py-2 text-sm text-red-200">
                  {error}
                </div>
              ) : null}
            </div>
          </section>

          <section className="w-full rounded-2xl border border-slate-800 bg-slate-950/50 p-6 lg:w-3/5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-200">
                Output
              </h2>
              {output ? (
                <span className="text-xs text-slate-400">
                  {output.length.toLocaleString()} chars
                </span>
              ) : null}
            </div>

            {output ? (
              <pre className="max-h-[60vh] overflow-auto whitespace-pre-wrap rounded-lg bg-slate-900/40 p-4 text-sm leading-relaxed text-slate-100">
                {output}
              </pre>
            ) : (
              <div className="rounded-lg border border-dashed border-slate-800 bg-slate-900/20 p-4 text-sm text-slate-400">
                Your response will appear here.
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

