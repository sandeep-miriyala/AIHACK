"use client";
// One answer: the tool, what it does, how to use it, and a link. Words from
// this site only (lib/home/askSite.ts).
import Link from "next/link";
import { ArrowRightIcon, ExternalIcon } from "@yuktishaalaa/yuktai/icons";
import type { Reply, Source } from "@/lib/home/askSite";

type T = (k: string) => string;

function ToolLink({ s, t, primary }: { s: Source; t: T; primary?: boolean }) {
  const cls = primary ? "at-ask-open is-primary" : "at-ask-open";
  return s.external ? (
    <a href={s.href} target="_blank" rel="noreferrer" className={cls}>
      {t("openTool").replace("{x}", s.title)} <ExternalIcon size={16} aria-hidden="true" />
    </a>
  ) : (
    <Link href={s.href} className={cls}>
      {t("openTool").replace("{x}", s.title)} <ArrowRightIcon size={16} aria-hidden="true" />
    </Link>
  );
}

export default function AnswerCard({ reply, t }: { reply: Reply; t: T }) {
  if (reply.kind === "none" || !reply.best) {
    return (
      <div className="at-ask-a is-none">
        <p>{t("notFound")}</p>
        <ul className="at-ask-chips">
          {reply.more.map((s) => (
            <li key={s.href}>
              <Link href={s.href}>{s.title}</Link>
            </li>
          ))}
        </ul>
      </div>
    );
  }
  const b = reply.best;
  return (
    <div className="at-ask-a">
      {reply.translated && (
        <p className="at-ask-note">
          {t("translatedAs")}: <q lang="en">{reply.translated}</q>
        </p>
      )}
      {reply.kind === "partial" && <p className="at-ask-note">{t("closest")}</p>}
      <p className="at-ask-group">{b.group}</p>
      <h3 className="at-ask-title" lang="en">{b.title}</h3>
      <p lang="en">{b.summary}</p>
      {b.steps && b.steps.length > 0 && (
        <>
          <p className="at-ask-sub">{t("howTo")}</p>
          <ol className="at-ask-steps" lang="en">
            {b.steps.map((s) => <li key={s}>{s}</li>)}
          </ol>
        </>
      )}
      <ToolLink s={b} t={t} primary />
      {reply.more.length > 0 && (
        <>
          <p className="at-ask-sub">{t("alsoSee")}</p>
          <ul className="at-ask-chips">
            {reply.more.map((s) => (
              <li key={s.href + s.title}>
                {s.external ? <a href={s.href} target="_blank" rel="noreferrer">{s.title}</a> : <Link href={s.href}>{s.title}</Link>}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
