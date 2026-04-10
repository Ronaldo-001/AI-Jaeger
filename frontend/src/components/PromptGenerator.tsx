import { useMemo, useState } from "react";

type Provider = "openai" | "anthropic";

type GenerateRequest = {
  provider: Provider;
  model: string;
  apiKey: string;
  prompt: string;
  temperature: number;
  maxTokens: number;
};

type GenerateResponse = {
  text: string;
  provider: Provider;
  model: string;
  usage?: Record<string, unknown>;
};

export default function PromptGenerator() {
  const [provider, setProvider] = useState<Provider>("openai");
  const [model, setModel] = useState<string>("");
  const [apiKey, setApiKey] = useState<string>("");
  const [prompt, setPrompt] = useState<string>("");
  const [temperature, setTemperature] = useState<number>(0.7);
  const [maxTokens, setMaxTokens] = useState<number>(512);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string>("");
  const [error, setError] = useState<string>("");

  const isReady = useMemo(() => {
    return (
      provider &&
      model.trim().length > 0 &&
      apiKey.trim().length > 0 &&
      prompt.trim().length > 0 &&
      temperature >= 0 &&
      maxTokens > 0
    );
  }, [provider, model, apiKey, prompt, temperature, maxTokens]);

  async function onGenerate() {
    if (!isReady || loading) return;

    setLoading(true);
    setError("");
    setResult("");

    const body: GenerateRequest = {
      provider,
      model: model.trim(),
      apiKey,
      prompt,
      temperature,
      maxTokens,
    };

    try {
      const resp = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!resp.ok) {
        // Backend returns { detail: "..." } for HTTPException.
        let detail = `Request failed with status ${resp.status}`;
        try {
          const err = (await resp.json()) as { detail?: string };
          if (err.detail) detail = err.detail;
        } catch {
          // Ignore JSON parse errors; keep default message.
        }
        throw new Error(detail);
      }

      const data = (await resp.json()) as GenerateResponse;
      setResult(data.text ?? "");
    } catch (e) {
      const message = e instanceof Error ? e.message : "Unknown error";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/50 p-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold tracking-tight">Generate</h2>
            {loading ? (
              <span className="text-sm text-slate-400">Calling provider...</span>
            ) : (
              <span className="text-sm text-slate-400">Single full response</span>
            )}
          </div>

          <div className="grid gap-4">
            <label className="grid gap-2">
              <span className="text-sm text-slate-300">Provider</span>
              <select
                className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 outline-none focus:border-indigo-500"
                value={provider}
                onChange={(e) => setProvider(e.target.value as Provider)}
              >
                <option value="openai">OpenAI</option>
                <option value="anthropic">Anthropic</option>
              </select>
            </label>

            <label className="grid gap-2">
              <span className="text-sm text-slate-300">Model</span>
              <input
                className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 outline-none focus:border-indigo-500"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder={provider === "openai" ? "e.g. gpt-4.1-mini" : "e.g. claude-3-5-sonnet-latest"}
              />
            </label>

            <label className="grid gap-2">
              <span className="text-sm text-slate-300">API key</span>
              <input
                className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 outline-none focus:border-indigo-500"
                value={apiKey}
                type="password"
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Paste your provider API key"
              />
            </label>

            <div className="grid grid-cols-2 gap-4">
              <label className="grid gap-2">
                <span className="text-sm text-slate-300">Temperature</span>
                <input
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 outline-none focus:border-indigo-500"
                  type="number"
                  step={0.1}
                  min={0}
                  max={2}
                  value={temperature}
                  onChange={(e) => setTemperature(Number(e.target.value))}
                />
              </label>

              <label className="grid gap-2">
                <span className="text-sm text-slate-300">Max tokens</span>
                <input
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 outline-none focus:border-indigo-500"
                  type="number"
                  step={1}
                  min={1}
                  value={maxTokens}
                  onChange={(e) => setMaxTokens(Number(e.target.value))}
                />
              </label>
            </div>

            <label className="grid gap-2">
              <span className="text-sm text-slate-300">Prompt</span>
              <textarea
                className="min-h-[160px] resize-y rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 outline-none focus:border-indigo-500"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Write what you want the model to respond to..."
              />
            </label>

            {error ? (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
                {error}
              </div>
            ) : null}

            <button
              className="mt-1 w-full rounded-xl bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
              onClick={onGenerate}
              disabled={!isReady || loading}
            >
              {loading ? "Generating..." : "Generate"}
            </button>
          </div>
        </div>

        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold tracking-tight">Output</h2>
            {result ? <span className="text-sm text-slate-400">Done</span> : null}
          </div>

          <div className="h-full">
            <textarea
              className="h-[420px] w-full resize-none rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 outline-none focus:border-indigo-500"
              value={result}
              readOnly
              placeholder="Your generated text will appear here..."
            />
          </div>
        </div>
      </div>
    </div>
  );
}

