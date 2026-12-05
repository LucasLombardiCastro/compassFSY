"use client";

import { useReducedMotion } from "framer-motion";
import { BookOpen } from "lucide-react";
import { useEffect, useState } from "react";

interface ScriptureEditorProps {
  initialScripture: string;
}

export function ScriptureEditor({ initialScripture }: ScriptureEditorProps) {
  const reduceMotion = useReducedMotion();
  const [typed, setTyped] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const scripture = initialScripture.trim();

  // Type the company scripture in on the dashboard; reduced-motion users get
  // the full text straight away.
  useEffect(() => {
    if (!scripture) {
      setTyped("");
      setIsTyping(false);
      return;
    }

    if (reduceMotion) {
      setTyped(scripture);
      setIsTyping(false);
      return;
    }

    const duration = 2000;
    const start = performance.now();
    setTyped("");
    setIsTyping(true);

    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const count = Math.ceil(scripture.length * progress);
      setTyped(scripture.slice(0, count));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setIsTyping(false);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [scripture, reduceMotion]);

  return (
    <div className="mt-3 flex max-w-xl items-start gap-2.5">
      <BookOpen className="mt-0.5 h-4 w-4 shrink-0 -scale-x-100 text-muted-foreground" />
      <p className="text-[15px] italic leading-relaxed text-muted-foreground">
        {scripture ? (
          <>
            <span aria-hidden="true">
              “{typed}
              {isTyping && (
                <span className="ml-0.5 animate-pulse font-light">|</span>
              )}
              {!isTyping && "”"}
            </span>
            <span className="sr-only">{scripture}</span>
          </>
        ) : (
          <span className="text-muted-foreground/60">
            Escritura da companhia ainda não definida.
          </span>
        )}
      </p>
    </div>
  );
}
