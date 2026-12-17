"use client";
import { useState } from "react";
import { btnPrimary } from "./ui";

/** POST-on-click action (confirm / unsubscribe / delete). Mail scanners that merely open links can't trigger it. */
export function TokenAction({ endpoint, token, label, doneTitle, doneText, errorFallback }: {
  endpoint: string; token: string; label: string; doneTitle: string; doneText: string; errorFallback: string;
}) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  async function go() {
    setState("busy");
    try {
      const r = await fetch(`${endpoint}?t=${encodeURIComponent(token)}`, { method: "POST" });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d.ok) return setState("done");
      setMsg(d.error || errorFallback); setState("error");
    } catch { setMsg(errorFallback); setState("error"); }
  }
  if (state === "done") return <div role="status"><h1 className="text-3xl">{doneTitle}</h1><p className="mt-4">{doneText}</p></div>;
  return (
    <div>
      <button onClick={go} disabled={state === "busy"} className={`${btnPrimary} disabled:opacity-60`}>{state === "busy" ? "One moment…" : label}</button>
      {state === "error" && <p role="alert" className="mt-4 text-sm text-red-800">{msg}</p>}
    </div>
  );
}
