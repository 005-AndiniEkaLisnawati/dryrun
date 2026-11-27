"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  ArrowUp,
  Check,
  Copy,
  RotateCcw,
  Settings2,
  Square,
  X,
} from "lucide-react";
import { Mascot, type MascotMood } from "./Mascot";
import { Markdown } from "@/components/ui/Markdown";
import { useStored } from "@/lib/storage";
import {
  AI_PRESETS,
  AI_SETTINGS_KEY,
  DEFAULT_AI,
  DruAiError,
  MODEL_SUGGESTIONS,
  clampContext,
  listModels,
  onAskDru,
  streamChat,
  systemPrompt,
  type AiErrorKind,
  type ChatMsg,
  type DruAiSettings,
  type DruContext,
} from "@/lib/dru-ai";

const GENERAL_SUGGESTIONS = [
  "Jelaskan pelan-pelan dari awal",
  "Kasih analogi sehari-hari",
  "Kasih 1 soal latihan + jawabannya",
];

/** Panel chat "Tanya Dru": AI lokal (Ollama dsb.) yang menjelaskan materi yang sedang dibaca. */
export function DruChat() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<"chat" | "setup">("chat");
  const [settings, setSettings] = useStored<DruAiSettings>(
    AI_SETTINGS_KEY,
    DEFAULT_AI,
  );
  const [ctx, setCtx] = useState<DruContext | null>(null);
  const [msgs, setMsgs] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{
    kind: AiErrorKind;
    message: string;
  } | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const send = useCallback(
    async (text: string, context: DruContext | null = ctx) => {
      const q = text.trim();
      if (!q || busy) return;
      setError(null);
      setInput("");
      const history = [...msgs, { role: "user" as const, content: q }];
      setMsgs([...history, { role: "assistant", content: "" }]);
      setBusy(true);
      const ac = new AbortController();
      abortRef.current = ac;
      const page = `${document.title} (${pathname})`;
      try {
        let acc = "";
        for await (const piece of streamChat(
          settings,
          [
            { role: "system", content: systemPrompt(page, context) },
            ...history.slice(-10),
          ],
          ac.signal,
        )) {
          acc += piece;
          setMsgs([...history, { role: "assistant", content: acc }]);
        }
        if (!acc && !ac.signal.aborted)
          throw new DruAiError("http", "Server AI tidak mengirim jawaban.");
      } catch (e) {
        const err =
          e instanceof DruAiError
            ? e
            : new DruAiError("http", (e as Error).message);
        setError({ kind: err.kind, message: err.message });
        // pertanyaan dikembalikan ke input supaya tinggal kirim ulang (tanpa dobel di riwayat)
        setMsgs(msgs);
        setInput(q);
      } finally {
        setBusy(false);
        abortRef.current = null;
      }
    },
    [busy, ctx, msgs, pathname, settings],
  );

  // Dipanggil dari tombol "Tanya Dru" di diagram / topik.
  const sendRef = useRef(send);
  useEffect(() => {
    sendRef.current = send;
  }, [send]);
  useEffect(
    () =>
      onAskDru((d) => {
        setOpen(true);
        setView("chat");
        if (d.context) {
          const c = { ...d.context, text: clampContext(d.context.text) };
          setCtx(c);
          if (d.question) void sendRef.current(d.question, c);
        } else if (d.question) void sendRef.current(d.question);
        requestAnimationFrame(() => inputRef.current?.focus());
      }),
    [],
  );

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [msgs, error]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const reset = () => {
    abortRef.current?.abort();
    setMsgs([]);
    setError(null);
    setCtx(null);
  };

  const mood: MascotMood = error
    ? "oops"
    : busy
      ? "thinking"
      : msgs.length
        ? "happy"
        : "cheer";

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group fixed bottom-4 right-4 z-40 flex items-end gap-1 border-2 border-ink bg-white pl-1 pr-4 shadow-[5px_5px_0_var(--color-ink)] transition hover:-translate-y-0.5 hover:shadow-[7px_7px_0_var(--color-track)] dark:border-zinc-100 dark:bg-zinc-900 dark:shadow-[5px_5px_0_var(--color-track)]"
        aria-label="Buka chat Tanya Dru"
      >
        <span className="-mt-5">
          <Mascot mood="happy" size={52} />
        </span>
        <span className="pb-2.5 text-left leading-none">
          <span className="label block text-track">Bingung?</span>
          <span
            className="mt-1 block text-[15px] font-extrabold uppercase"
            style={{ fontVariationSettings: "'wdth' 80" }}
          >
            Tanya Dru
          </span>
        </span>
      </button>
    );
  }

  return (
    <section
      aria-label="Chat Tanya Dru"
      className="fixed inset-x-2 bottom-2 z-40 flex h-[min(42rem,calc(100dvh-5rem))] flex-col border-2 border-ink bg-white shadow-[6px_6px_0_var(--color-ink)] sm:inset-x-auto sm:bottom-4 sm:right-4 sm:w-[27rem] dark:border-zinc-100 dark:bg-zinc-950 dark:shadow-[6px_6px_0_var(--color-track)]"
    >
      {/* header */}
      <header className="flex items-center gap-2 border-b-4 border-track bg-ink py-2 pl-2 pr-1.5 text-white">
        <Mascot mood={mood} size={42} />
        <div className="min-w-0 flex-1 leading-tight">
          <div className="display text-2xl">Coach Dru</div>
          <div className="label truncate text-[11px] text-white/60">
            {busy
              ? "sedang mengetik…"
              : `AI lokal · ${settings.model || "model belum dipilih"}`}
          </div>
        </div>
        <IconBtn
          label="Pengaturan AI"
          active={view === "setup"}
          onClick={() => setView((v) => (v === "setup" ? "chat" : "setup"))}
        >
          <Settings2 className="size-4" />
        </IconBtn>
        <IconBtn label="Mulai obrolan baru" onClick={reset}>
          <RotateCcw className="size-4" />
        </IconBtn>
        <IconBtn label="Tutup" onClick={() => setOpen(false)}>
          <X className="size-4" />
        </IconBtn>
      </header>

      {view === "setup" ? (
        <SetupView
          settings={settings}
          onChange={setSettings}
          onDone={() => setView("chat")}
        />
      ) : (
        <>
          {ctx && (
            <div className="flex items-center gap-2 border-b border-zinc-300 bg-paper px-3 py-1.5 text-[13px] dark:border-zinc-800 dark:bg-zinc-900">
              <span className="label shrink-0 text-track">Materi</span>
              <span className="min-w-0 flex-1 truncate font-semibold">
                {ctx.label}
              </span>
              <button
                type="button"
                onClick={() => setCtx(null)}
                className="text-zinc-500 hover:text-ink dark:hover:text-white"
                aria-label="Lepas materi"
              >
                <X className="size-3.5" />
              </button>
            </div>
          )}

          <div
            ref={scrollRef}
            className="min-h-0 flex-1 space-y-4 overflow-y-auto px-3 py-4"
          >
            {msgs.length === 0 && !error && (
              <div className="space-y-3">
                <p className="text-[15px] leading-snug">
                  {ctx ? (
                    <>
                      Aku sudah baca <b>{ctx.label}</b>. Bagian mana yang bikin
                      bingung?
                    </>
                  ) : (
                    <>
                      Ada materi yang belum nyambung? Tanya saja, nanti
                      kujelaskan pelan-pelan sampai paham.
                    </>
                  )}
                </p>
                {!ctx && (
                  <p className="text-[13px] text-zinc-500">
                    Tip: klik <b>Tanya Dru</b> di pojok diagram atau topik
                    supaya aku tahu materi yang sedang kamu baca.
                  </p>
                )}
                <div className="flex flex-col items-start gap-1.5 pt-1">
                  {(ctx?.suggestions?.length
                    ? ctx.suggestions
                    : GENERAL_SUGGESTIONS
                  ).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => send(s)}
                      className="border-2 border-ink px-2.5 py-1 text-left text-[13px] font-semibold hover:bg-ink hover:text-white dark:border-zinc-200 dark:hover:bg-white dark:hover:text-ink"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {msgs.map((m, i) =>
              m.role === "user" ? (
                <div
                  key={i}
                  className="ml-8 bg-ink px-3 py-2 text-[14.5px] text-white dark:bg-zinc-100 dark:text-ink"
                >
                  {m.content}
                </div>
              ) : (
                <AssistantMsg
                  key={i}
                  text={m.content}
                  pending={busy && i === msgs.length - 1}
                />
              ),
            )}

            {error && (
              <ErrorCard error={error} onSetup={() => setView("setup")} />
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void send(input);
            }}
            className="flex items-end gap-2 border-t-2 border-ink p-2 dark:border-zinc-700"
          >
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (
                  e.key === "Enter" &&
                  !e.shiftKey &&
                  !e.nativeEvent.isComposing
                ) {
                  e.preventDefault();
                  void send(input);
                }
              }}
              rows={2}
              placeholder={
                ctx ? "Tulis bagian yang bikin bingung…" : "Tulis pertanyaanmu…"
              }
              className="field min-h-[2.75rem] flex-1 resize-none text-[14.5px]"
            />
            {busy ? (
              <button
                type="button"
                onClick={() => abortRef.current?.abort()}
                className="btn size-11 shrink-0 px-0"
                aria-label="Hentikan jawaban"
              >
                <Square className="size-4 fill-current" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                className="btn-primary size-11 shrink-0 px-0 disabled:opacity-40"
                aria-label="Kirim"
              >
                <ArrowUp className="size-5" />
              </button>
            )}
          </form>
        </>
      )}
    </section>
  );
}

function IconBtn({
  label,
  onClick,
  active,
  children,
}: {
  label: string;
  onClick: () => void;
  active?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`grid size-8 place-items-center transition hover:bg-white hover:text-ink ${active ? "bg-white text-ink" : ""}`}
    >
      {children}
    </button>
  );
}

function AssistantMsg({ text, pending }: { text: string; pending: boolean }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="group border-l-4 border-track pl-3">
      {text ? (
        <Markdown className="text-[14.5px]">{text}</Markdown>
      ) : (
        <p
          className="flex items-center gap-1 py-1 text-zinc-500"
          aria-live="polite"
        >
          Dru lagi mikir
          <span className="inline-flex gap-0.5">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="size-1.5 animate-pulse bg-track"
                style={{ animationDelay: `${i * 150}ms` }}
              />
            ))}
          </span>
        </p>
      )}
      {text && !pending && (
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
          className="label mt-1 flex items-center gap-1 opacity-0 transition hover:text-ink group-hover:opacity-100 focus:opacity-100 dark:hover:text-white"
        >
          {copied ? <Check className="size-3" /> : <Copy className="size-3" />}{" "}
          {copied ? "Tersalin" : "Salin"}
        </button>
      )}
    </div>
  );
}

function ErrorCard({
  error,
  onSetup,
}: {
  error: { kind: AiErrorKind; message: string };
  onSetup: () => void;
}) {
  const title =
    error.kind === "unreachable"
      ? "Dru belum tersambung ke AI lokal"
      : error.kind === "model"
        ? "Modelnya belum diunduh"
        : "Server AI menolak permintaan";
  return (
    <div className="border-2 border-track bg-track/5 p-3 text-[14px]">
      <p className="font-bold">{title}</p>
      <p className="mt-1 text-zinc-600 dark:text-zinc-400">
        {error.kind === "unreachable"
          ? "Pastikan Ollama sudah terpasang dan berjalan di laptopmu. Tanpa langganan, gratis, dan datanya tidak keluar dari laptop."
          : error.message}
      </p>
      <button
        type="button"
        onClick={onSetup}
        className="btn mt-3 px-3 py-1.5 text-sm"
      >
        Lihat cara setup
      </button>
    </div>
  );
}

/* ---------------- setup ---------------- */

function SetupView({
  settings,
  onChange,
  onDone,
}: {
  settings: DruAiSettings;
  onChange: (s: DruAiSettings) => void;
  onDone: () => void;
}) {
  const [test, setTest] = useState<{
    state: "idle" | "loading" | "ok" | "fail";
    models?: string[];
    message?: string;
  }>({ state: "idle" });
  const origin = window.location.origin;
  const isLocalOrigin = /^https?:\/\/(localhost|127\.0\.0\.1)(:|$)/.test(
    origin,
  );
  const isOllama = settings.baseUrl.includes(":11434");

  const runTest = async () => {
    setTest({ state: "loading" });
    try {
      const models = await listModels(settings);
      setTest({ state: "ok", models });
    } catch (e) {
      setTest({ state: "fail", message: (e as Error).message });
    }
  };

  const modelMissing =
    test.state === "ok" &&
    settings.model &&
    !test.models?.some(
      (m) => m === settings.model || m === `${settings.model}:latest`,
    );

  return (
    <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-3 py-4 text-[14px]">
      <div>
        <p className="label mb-2">1 · Pasang AI lokal (sekali saja)</p>
        <ol className="space-y-2">
          <Step n="a">
            Unduh <b>Ollama</b> dari{" "}
            <span className="font-mono text-[13px]">ollama.com/download</span>,
            lalu buka aplikasinya.
          </Step>
          <Step n="b">
            Unduh modelnya lewat Terminal:
            <Cmd>{`ollama pull ${settings.model || "hermes3:3b"}`}</Cmd>
          </Step>
          {!isLocalOrigin && isOllama && (
            <Step n="c">
              Karena DryRun dibuka dari <b>{origin}</b>, izinkan situs ini
              mengakses Ollama, lalu tutup &amp; buka ulang Ollama:
              <Cmd>{`launchctl setenv OLLAMA_ORIGINS "${origin}"`}</Cmd>
              <span className="text-[12.5px] text-zinc-500">
                Windows/Linux: set environment variable OLLAMA_ORIGINS dengan
                nilai yang sama. Browser mungkin minta izin akses jaringan
                lokal, pilih Izinkan.
              </span>
            </Step>
          )}
        </ol>
      </div>

      <div>
        <p className="label mb-2">2 · Pilih model</p>
        <div className="space-y-1.5">
          {MODEL_SUGGESTIONS.map((m) => (
            <label
              key={m.id}
              className={`flex cursor-pointer items-start gap-2 border-2 px-2.5 py-1.5 ${settings.model === m.id ? "border-ink dark:border-zinc-100" : "border-zinc-200 dark:border-zinc-800"}`}
            >
              <input
                type="radio"
                name="dru-model"
                className="mt-1 accent-[var(--color-track)]"
                checked={settings.model === m.id}
                onChange={() => onChange({ ...settings, model: m.id })}
              />
              <span>
                <span className="font-mono text-[13px] font-semibold">
                  {m.id}
                </span>
                <span className="block text-[12.5px] text-zinc-500">
                  {m.note}
                </span>
              </span>
            </label>
          ))}
        </div>
      </div>

      <details className="group">
        <summary className="label cursor-pointer list-none hover:text-ink dark:hover:text-white">
          3 · Lanjutan (server lain) ▾
        </summary>
        <div className="mt-2 space-y-2">
          <div className="flex gap-1.5">
            {AI_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() =>
                  onChange({
                    ...settings,
                    baseUrl: p.baseUrl,
                    model: p.model || settings.model,
                  })
                }
                className={`border-2 px-2 py-0.5 text-[12.5px] font-semibold ${settings.baseUrl === p.baseUrl ? "border-ink bg-ink text-white dark:border-white dark:bg-white dark:text-ink" : "border-zinc-300 dark:border-zinc-700"}`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <Field
            label="Base URL (OpenAI-compatible)"
            value={settings.baseUrl}
            onChange={(v) => onChange({ ...settings, baseUrl: v })}
          />
          <Field
            label="Nama model"
            value={settings.model}
            onChange={(v) => onChange({ ...settings, model: v })}
          />
          <Field
            label="API key (opsional, disimpan di browser ini saja)"
            value={settings.apiKey}
            type="password"
            onChange={(v) => onChange({ ...settings, apiKey: v })}
          />
        </div>
      </details>

      <div className="space-y-2 border-t-2 border-ink pt-3 dark:border-zinc-700">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={runTest}
            className="btn flex-1 py-2"
            disabled={test.state === "loading"}
          >
            {test.state === "loading" ? "Mengecek…" : "Tes koneksi"}
          </button>
          <button
            type="button"
            onClick={onDone}
            className="btn-primary flex-1 py-2"
          >
            Kembali ke chat
          </button>
        </div>
        {test.state === "ok" && !modelMissing && (
          <p className="font-semibold text-emerald-700 dark:text-emerald-400">
            ✓ Tersambung. Dru siap menjawab.
          </p>
        )}
        {modelMissing && (
          <p className="text-track">
            Tersambung, tapi model <b>{settings.model}</b> belum diunduh.
            Terpasang:{" "}
            {test.models?.length ? test.models.join(", ") : "belum ada"}.
          </p>
        )}
        {test.state === "fail" && (
          <p className="text-track">
            {test.message} Cek apakah Ollama sudah dibuka
            {!isLocalOrigin && isOllama
              ? " dan OLLAMA_ORIGINS sudah diatur"
              : ""}
            .
          </p>
        )}
      </div>
    </div>
  );
}

function Step({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <li className="flex gap-2">
      <span className="grid size-5 shrink-0 place-items-center bg-ink text-[11px] font-bold text-white dark:bg-white dark:text-ink">
        {n}
      </span>
      <div className="min-w-0 flex-1 space-y-1.5">{children}</div>
    </li>
  );
}

function Cmd({ children }: { children: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center bg-ink text-white">
      <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap px-2.5 py-1.5 font-mono text-[12.5px]">
        {children}
      </code>
      <button
        type="button"
        onClick={() => {
          void navigator.clipboard.writeText(children);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
        className="grid size-8 shrink-0 place-items-center hover:bg-track"
        aria-label="Salin perintah"
      >
        {copied ? (
          <Check className="size-3.5" />
        ) : (
          <Copy className="size-3.5" />
        )}
      </button>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="text-[12.5px] text-zinc-500">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="field mt-0.5 w-full font-mono text-[13px]"
        autoComplete="off"
        spellCheck={false}
      />
    </label>
  );
}
