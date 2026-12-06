"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  CHAT_QUESTION_MAX_LENGTH,
  type ChatResponse,
  type QuotaSnapshot,
} from "@portfolio/shared";
import { useAuth } from "@/components/auth-provider";
import { Icon } from "@/components/icons";
import { ApiError, api } from "@/lib/api";
import { formatQuotaReset } from "@/lib/format";
import { validateQuestion } from "@/lib/validation";

const exampleQuestions = [
  "What cloud platforms and infrastructure-as-code tools does Ongun use?",
  "How does Ongun approach zero-trust security and supply-chain integrity?",
  "What production AI systems has Ongun built with Gemini?",
];

function QuotaMeter({ quota }: { quota: QuotaSnapshot }) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="mono-label">Daily questions</span>
        <span className="font-mono text-xs text-[var(--muted)]">
          {quota.used}/{quota.limit}
        </span>
      </div>
      <div className="mt-3 flex gap-1.5" aria-hidden="true">
        {Array.from({ length: quota.limit }, (_, index) => (
          <span
            key={index}
            className={`h-1.5 flex-1 rounded-full ${
              index < quota.used ? "bg-[var(--lime)]" : "bg-white/[0.08]"
            }`}
          />
        ))}
      </div>
      <p className="mt-3 text-xs text-[var(--muted)]">
        {quota.remaining > 0
          ? `${quota.remaining} ${quota.remaining === 1 ? "question" : "questions"} remaining.`
          : "Daily limit reached."}{" "}
        {formatQuotaReset(quota.resetAt)}.
      </p>
    </div>
  );
}

export function ChatClient() {
  const { user, loading, refresh } = useAuth();
  const [quota, setQuota] = useState<QuotaSnapshot | null>(null);
  const [quotaError, setQuotaError] = useState<string | null>(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<ChatResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const loadQuota = useCallback(async () => {
    setQuotaError(null);
    try {
      setQuota(await api.quota());
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 401) {
        await refresh();
        return;
      }
      setQuotaError(
        caught instanceof ApiError ? caught.message : "Unable to load the quota right now.",
      );
    }
  }, [refresh]);

  useEffect(() => {
    // Quota is external server state; load it when the session becomes available.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (user) void loadQuota();
  }, [user, loadQuota]);

  const submit = async (text: string) => {
    const validation = validateQuestion(text);
    if (validation) {
      setError(validation);
      return;
    }

    setPending(true);
    setError(null);
    try {
      const result = await api.chat(text.trim());
      setAnswer(result);
      setQuota(result.quota);
      setQuestion("");
    } catch (caught) {
      if (caught instanceof ApiError) {
        if (caught.code === "UNAUTHENTICATED") {
          await refresh();
          setError("Your session expired. Sign in again to continue.");
          return;
        }
        const details = caught.details as { quota?: QuotaSnapshot } | undefined;
        if (caught.code === "QUOTA_EXCEEDED" && details?.quota) {
          setQuota(details.quota);
        }
        setError(caught.message);
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setPending(false);
    }
  };

  if (loading) {
    return (
      <div className="panel mx-auto max-w-3xl p-8">
        <div className="h-4 w-32 animate-pulse rounded bg-white/[0.06]" />
        <div className="mt-5 h-10 w-full animate-pulse rounded bg-white/[0.04]" />
        <div className="mt-3 h-10 w-2/3 animate-pulse rounded bg-white/[0.04]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="grid gap-4 lg:grid-cols-[1fr_0.85fr]">
        <div className="panel p-8 md:p-10">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[rgba(200,241,105,0.25)] bg-[rgba(200,241,105,0.07)] text-[var(--lime)]">
            <Icon name="lock" size={20} />
          </span>
          <h2 className="h2 mt-5 text-2xl">Authentication required.</h2>
          <p className="lede mt-3 text-sm">
            Chat with My CV is available to verified users only. Create an account, verify
            your email, and ask up to three grounded questions per day.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/login" className="btn btn-primary">
              Sign in
            </Link>
            <Link href="/register" className="btn btn-secondary">
              Create account
            </Link>
          </div>
          <div className="mt-8 grid gap-3 border-t border-[var(--line)] pt-6 sm:grid-cols-2">
            {[
              ["Verified email", "Disposable and temporary domains are rejected."],
              ["Three per day", "The counter is enforced server-side in UTC."],
              ["Grounded answers", "Retrieval cites the CV sections used."],
              ["Minimal data", "No chat history is stored by the API."],
            ].map(([title, body]) => (
              <div key={title}>
                <p className="flex items-center gap-2 text-xs font-semibold text-[var(--text)]">
                  <Icon name="check" size={13} className="text-[var(--lime)]" /> {title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">{body}</p>
              </div>
            ))}
          </div>
        </div>

        <aside className="panel flex flex-col p-8">
          <p className="mono-label">Example questions</p>
          <div className="mt-4 space-y-2">
            {exampleQuestions.map((item) => (
              <p
                key={item}
                className="rounded-lg border border-[var(--line)] bg-white/[0.02] p-3 text-xs leading-relaxed text-[var(--muted)]"
              >
                “{item}”
              </p>
            ))}
          </div>
          <p className="mt-auto pt-6 font-mono text-[10px] leading-relaxed text-[var(--faint)]">
            Session cookie · verified account · server-enforced quota · Gemini generation
          </p>
        </aside>
      </div>
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[0.34fr_0.66fr] lg:items-start">
      <aside className="space-y-4 lg:sticky lg:top-24">
        <div className="panel p-5">
          <div className="mb-4 flex items-center gap-2">
            <span className="status-dot" />
            <span className="text-xs font-semibold text-[var(--text)]">Verified session</span>
          </div>
          <p className="truncate text-xs text-[var(--muted)]">{user.email}</p>
          <div className="mt-5 border-t border-[var(--line)] pt-5">
            {quota ? (
              <QuotaMeter quota={quota} />
            ) : quotaError ? (
              <div>
                <p className="text-xs text-[var(--danger)]">{quotaError}</p>
                <button type="button" onClick={loadQuota} className="btn btn-ghost mt-2 !px-0">
                  Retry
                </button>
              </div>
            ) : (
              <div className="h-16 animate-pulse rounded bg-white/[0.04]" />
            )}
          </div>
        </div>

        <div className="panel p-5">
          <p className="mono-label">Guardrails</p>
          <ul className="mt-3 space-y-2.5">
            {[
              "Answers only from CV context",
              "No employer or metric invention",
              "Prompt injection treated as data",
              "Failed generations are refunded",
            ].map((item) => (
              <li key={item} className="flex gap-2 text-xs leading-relaxed text-[var(--muted)]">
                <Icon name="check" size={13} className="mt-0.5 shrink-0 text-[var(--lime)]" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="panel p-5">
          <p className="mono-label">Model</p>
          <p className="mt-2 font-mono text-xs text-[var(--cyan)]">
            {answer?.model ?? "gemini-2.5-flash"}
          </p>
          <p className="mt-2 text-[11px] leading-relaxed text-[var(--faint)]">
            Gemini is the default provider. Vertex AI can be enabled server-side without
            changing this interface.
          </p>
        </div>
      </aside>

      <div className="space-y-4">
        <div className="panel p-6 md:p-7">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void submit(question);
            }}
          >
            <div className="flex items-center justify-between">
              <label htmlFor="cv-question" className="text-sm font-semibold tracking-tight">
                Ask about Ongun&apos;s experience
              </label>
              <span className="font-mono text-[10px] text-[var(--faint)]">
                {question.length}/{CHAT_QUESTION_MAX_LENGTH}
              </span>
            </div>
            <textarea
              id="cv-question"
              className="input mt-3 min-h-[110px] resize-y"
              value={question}
              maxLength={CHAT_QUESTION_MAX_LENGTH}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="e.g. What has Ongun delivered with Kubernetes and Terraform?"
              disabled={pending || (quota?.remaining ?? 1) === 0}
              aria-describedby="question-help"
            />
            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p id="question-help" className="text-[11px] leading-relaxed text-[var(--faint)]">
                Grounded in the CV and returned with source citations.
              </p>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={pending || !question.trim() || (quota?.remaining ?? 1) === 0}
              >
                <Icon name="spark" size={15} />
                {pending ? "Thinking…" : "Ask question"}
              </button>
            </div>
          </form>

          {question.length === 0 && !answer ? (
            <div className="mt-5 border-t border-[var(--line)] pt-4">
              <p className="mono-label">Try one</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {exampleQuestions.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className="chip text-left transition hover:border-[var(--line-strong)] hover:text-[var(--text)]"
                    onClick={() => setQuestion(item)}
                    disabled={pending || (quota?.remaining ?? 1) === 0}
                  >
                    {item.length > 58 ? `${item.slice(0, 58)}…` : item}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {error ? (
            <div className="alert mt-4" role="alert">
              {error}
            </div>
          ) : null}
        </div>

        <div className="panel min-h-[280px] p-6 md:p-7" aria-live="polite">
          {pending ? (
            <div className="space-y-3">
              <div className="h-3 w-1/3 animate-pulse rounded bg-white/[0.06]" />
              <div className="h-3 w-full animate-pulse rounded bg-white/[0.04]" />
              <div className="h-3 w-11/12 animate-pulse rounded bg-white/[0.04]" />
              <div className="h-3 w-4/5 animate-pulse rounded bg-white/[0.04]" />
            </div>
          ) : answer ? (
            <div className="animate-rise">
              <div className="mb-4 flex items-center justify-between gap-3">
                <span className="mono-label">Answer</span>
                <span className="chip">
                  <Icon name="spark" size={11} className="text-[var(--lime)]" />
                  {answer.model}
                </span>
              </div>
              <p className="answer-text">{answer.answer}</p>
              <div className="mt-6 border-t border-[var(--line)] pt-4">
                <p className="mono-label">Grounded in</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {answer.citations.map((citation) => (
                    <Link
                      key={citation.id}
                      href={`/cv#${citation.id}`}
                      className="chip hover:border-[var(--line-strong)] hover:text-[var(--text)]"
                    >
                      {citation.title}
                    </Link>
                  ))}
                </div>
                <p className="mt-4 text-[11px] leading-relaxed text-[var(--faint)]">
                  Generated from the CV context. Confirm sensitive details directly before
                  relying on them.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex h-full min-h-[220px] flex-col items-center justify-center text-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--line)] bg-white/[0.02] text-[var(--faint)]">
                <Icon name="spark" size={20} />
              </span>
              <p className="mt-4 text-sm font-medium text-[var(--text)]">
                Ask the first question.
              </p>
              <p className="mt-1 max-w-sm text-xs leading-relaxed text-[var(--muted)]">
                Answers are retrieved from the CV, generated with Gemini, and returned with
                the sections used as grounding.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
