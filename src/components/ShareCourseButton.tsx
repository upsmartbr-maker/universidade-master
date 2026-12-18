"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Share2 } from "lucide-react";

interface ShareCourseButtonProps {
  title: string;
  path: string;
  text?: string;
  variant?: "compact" | "full";
  className?: string;
}

function copyTextFallback(value: string): boolean {
  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();

  try {
    return document.execCommand("copy");
  } finally {
    document.body.removeChild(textarea);
  }
}

export default function ShareCourseButton({
  title,
  path,
  text,
  variant = "compact",
  className = "",
}: ShareCourseButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied">("idle");
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  function showCopiedFeedback() {
    setStatus("copied");
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = window.setTimeout(() => {
      setStatus("idle");
      timeoutRef.current = null;
    }, 2200);
  }

  async function handleShare() {
    const shareUrl = new URL(path, window.location.origin).toString();

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title,
          text,
          url: shareUrl,
        });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
      }
    }

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        showCopiedFeedback();
        return;
      }
    } catch {
      // Fallback below handles restricted clipboard contexts.
    }

    if (copyTextFallback(shareUrl)) {
      showCopiedFeedback();
    }
  }

  const isCopied = status === "copied";
  const sizeClass =
    variant === "full" ? "w-full px-4 py-3" : "px-3.5 py-2.5 whitespace-nowrap";
  const stateClass = isCopied
    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
    : "border-slate-200 bg-slate-50 hover:bg-slate-100 hover:border-[#0B1437]/25 text-[#0B1437]";

  return (
    <button
      type="button"
      onClick={handleShare}
      aria-label={`Compartilhar ${title}`}
      title={isCopied ? "Link copiado!" : "Compartilhar anúncio"}
      className={`inline-flex items-center justify-center gap-1.5 border font-semibold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer ${sizeClass} ${stateClass} ${className}`}
    >
      {isCopied ? (
        <Check className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
      ) : (
        <Share2 className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
      )}
      <span aria-live="polite">{isCopied ? "Copiado!" : "Compartilhar"}</span>
    </button>
  );
}
