"use client";

import { useEffect, useState } from "react";

/**
 * Digita o texto letra por letra, com cursor piscando no final.
 * O texto completo fica reservado (invisível) para o layout não pular,
 * e disponível para leitores de tela desde o início.
 */
export function Typewriter({ text, delay = 500, speed = 90 }: { text: string; delay?: number; speed?: number }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let interval: ReturnType<typeof setInterval> | undefined;
    const start = setTimeout(() => {
      // Sem animação para quem prefere menos movimento: mostra o texto inteiro.
      if (reduceMotion) return setCount(text.length);
      interval = setInterval(() => {
        setCount((c) => {
          if (c >= text.length) clearInterval(interval);
          return Math.min(c + 1, text.length);
        });
      }, speed);
    }, reduceMotion ? 0 : delay);
    return () => {
      clearTimeout(start);
      clearInterval(interval);
    };
  }, [text, delay, speed]);

  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="inline-grid text-left">
        <span className="invisible col-start-1 row-start-1 whitespace-pre">{text} </span>
        <span className="col-start-1 row-start-1 whitespace-pre">
          {text.slice(0, count)}
          <span className="ml-0.5 inline-block animate-[blink_1.1s_steps(1)_infinite] font-light">|</span>
        </span>
      </span>
    </>
  );
}
