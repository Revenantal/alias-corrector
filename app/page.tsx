"use client";

import { useEffect, useMemo, useState } from "react";
import templateData from "../template-data.json";

type TemplateParams = {
  [canonical: string]: {
    aliases?: string[];
  };
};

type TemplateData = {
  params: TemplateParams;
  paramOrder?: string[];
};

type NormalizedResult = {
  output: string;
  dropped: string[];
};

function cleanLabel(raw: string) {
  const trimmed = raw.trim();
  const cleaned = trimmed
    .replace(/^[{|\s]+/, "")
    .replace(/[}\s]+$/, "")
    .replace(/^\|+/, "")
    .replace(/\|+$/, "")
    .trim();
  return cleaned || trimmed;
}

function buildAliasMap(params: TemplateParams) {
  const map = new Map<string, string>();
  Object.entries(params).forEach(([canonical, meta]) => {
    map.set(canonical.toLowerCase(), canonical);
    (meta.aliases ?? []).forEach((alias) => {
      map.set(alias.toLowerCase(), canonical);
    });
  });
  return map;
}

function normalizeInput(
  input: string,
  aliasMap: Map<string, string>,
  paramOrder: string[] = []
): NormalizedResult {
  const lines = input.split(/\r?\n/);
  const seen = new Set<string>(); // canonical keys already accepted
  const values = new Map<string, string>();
  const dropped: string[] = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (!line.includes("=")) {
      if (line.startsWith("{{") || line.startsWith("}}")) continue;
      dropped.push(cleanLabel(line));
      continue;
    }

    const [rawKey, ...rest] = line.split("=");
    const value = rest.join("=").trim();
    const cleanedKey = rawKey.replace(/^[|]/, "").trim();
    const canonical = aliasMap.get(cleanedKey.toLowerCase());

    if (!canonical) {
      dropped.push(cleanLabel(cleanedKey || line));
      continue;
    }

    if (seen.has(canonical)) {
      dropped.push(cleanLabel(cleanedKey));
      continue;
    }

    seen.add(canonical);
    values.set(canonical, normalizeValue(canonical, value));
  }

  const orderedKeys = [
    ...paramOrder.filter((key) => values.has(key)),
    ...Array.from(values.keys()).filter((key) => !paramOrder.includes(key)),
  ];

  const mappedLines = orderedKeys.map((key) => `| ${key} = ${values.get(key)}`);

  const output =
    mappedLines.length > 0
      ? ["{{Item", ...mappedLines, "}}"].join("\n")
      : "";

  return { output, dropped };
}

function normalizeValue(canonicalKey: string, value: string) {
  const trimmed = value.trim();
  const isWrapped =
    trimmed.startsWith("[[") && trimmed.endsWith("]]") && trimmed.length > 4;

  // Keep media/file style links wrapped; unwrap simple wiki links for readability.
  if (isWrapped && trimmed.includes(":")) {
    return trimmed;
  }
  if (isWrapped) {
    return trimmed.slice(2, -2);
  }

  return trimmed;
}

export default function Home() {
  const [input, setInput] = useState("");
  const [autoCopy, setAutoCopy] = useState(false);
  const [copyStatus, setCopyStatus] = useState<"idle" | "success" | "error">(
    "idle"
  );

  const aliasMap = useMemo(
    () => buildAliasMap((templateData as TemplateData).params),
    []
  );

  const { output, dropped } = useMemo(
    () =>
      normalizeInput(
        input,
        aliasMap,
        (templateData as TemplateData).paramOrder ?? []
      ),
    [input, aliasMap]
  );

  useEffect(() => {
    if (!autoCopy || !output) return;
    navigator.clipboard
      ?.writeText(output)
      .then(() => setCopyStatus("success"))
      .catch(() => setCopyStatus("error"));
  }, [autoCopy, output]);

  const handleCopyClick = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setCopyStatus("success");
    } catch {
      setCopyStatus("error");
    }
  };

  const copyMessage =
    copyStatus === "success"
      ? "Copied to clipboard"
      : copyStatus === "error"
        ? "Copy failed. Check permissions."
        : "";

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0b0f19] via-[#0f1729] to-[#0b0f19] text-zinc-100">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-6 py-12 lg:px-10">
        <header className="flex flex-col gap-2">
          <p className="text-sm uppercase tracking-[0.35em] text-indigo-300/80">
            Alias Corrector
          </p>
          <h1 className="text-3xl font-semibold text-white sm:text-4xl">
            Paste messy aliases, get clean keys
          </h1>
          <p className="text-sm text-zinc-400">
            Input expects lines like{" "}
            <code className="rounded bg-white/5 px-2 py-1 text-xs text-indigo-200">
              key = value
            </code>{" "}
            using aliases defined in <code>template-data.json</code>. Unknown
            keys are dropped; duplicates keep the first value.
          </p>
        </header>

        <div className="grid flex-1 grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="flex flex-col rounded-2xl border border-white/10 bg-white/5 shadow-lg shadow-black/40">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/90 shadow-[0_0_0_6px_rgba(16,185,129,0.15)]" />
                <h2 className="text-sm font-semibold text-white">Raw Input</h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="rounded-full px-3 py-1 text-xs font-medium text-zinc-200 ring-1 ring-white/15 transition hover:bg-white/10 active:scale-[0.98]"
                  onClick={() => setInput("")}
                >
                  Clear
                </button>
              </div>
            </div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste data in the format: key = value"
              className="h-[460px] w-full resize-none bg-transparent px-4 py-4 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
            />
          </section>

          <section className="flex flex-col rounded-2xl border border-indigo-500/30 bg-[#0c1120]/80 shadow-lg shadow-black/50">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-indigo-500/20 px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="h-2.5 w-2.5 rounded-full bg-indigo-400/90 shadow-[0_0_0_6px_rgba(129,140,248,0.2)]" />
                <h2 className="text-sm font-semibold text-white">Output</h2>
              </div>
              <div className="flex items-center gap-3 text-xs text-zinc-300">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border border-indigo-400/50 bg-transparent accent-indigo-400"
                    checked={autoCopy}
                    onChange={(e) => setAutoCopy(e.target.checked)}
                  />
                  Auto-copy
                </label>
                <button
                  type="button"
                  onClick={handleCopyClick}
                  disabled={!output}
                  className="rounded-full bg-indigo-500 px-3 py-1 font-semibold text-[13px] text-white shadow-lg shadow-indigo-900/60 transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:bg-indigo-800/40 disabled:text-indigo-200/60"
                >
                  Copy output
                </button>
              </div>
            </div>
            <textarea
              value={output}
              readOnly
              className="h-[360px] w-full resize-none bg-transparent px-4 py-4 text-sm text-indigo-50 focus:outline-none"
              placeholder="Normalized output will appear here…"
            />
            <div className="flex flex-col gap-2 border-t border-indigo-500/20 px-4 py-3 text-xs text-zinc-300">
              <div className="flex items-center justify-between">
                <span>
                  {output ? `${output.split("\n").length} mapped line(s)` : "No mapped lines yet"}
                </span>
                {copyMessage && (
                  <span
                    className={
                      copyStatus === "error"
                        ? "text-amber-300"
                        : "text-emerald-300"
                    }
                  >
                    {copyMessage}
                  </span>
                )}
              </div>
              {dropped.length > 0 ? (
                <div className="text-amber-200/90">
                  <p className="font-medium">Dropped:</p>
                  <ul className="mt-1 list-disc space-y-1 pl-5">
                    {dropped.map((item, idx) => (
                      <li key={`${item}-${idx}`}>{item}</li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="text-zinc-500">Dropped: none</p>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
