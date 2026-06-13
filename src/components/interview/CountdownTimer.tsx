"use client";

import { useState, useEffect, useRef } from "react";

interface CountdownTimerProps {
  seconds: number;
  active: boolean;
  onTimeUp: () => void;
}

export function CountdownTimer({ seconds, active, onTimeUp }: CountdownTimerProps) {
  const [remaining, setRemaining] = useState(seconds);
  const firedRef = useRef(false);

  useEffect(() => {
    if (active) {
      setRemaining(seconds);
      firedRef.current = false;
    }
  }, [active, seconds]);

  useEffect(() => {
    if (!active || remaining <= 0) return;
    const timer = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          clearInterval(timer);
          if (!firedRef.current) {
            firedRef.current = true;
            onTimeUp();
          }
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [active, remaining > 0, onTimeUp]);

  const pct = seconds > 0 ? (remaining / seconds) * 100 : 0;
  const color =
    pct > 50 ? "text-green-400" : pct > 25 ? "text-yellow-400" : "text-red-400";
  const barColor =
    pct > 50 ? "bg-green-500" : pct > 25 ? "bg-yellow-500" : "bg-red-500";
  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;

  return (
    <div className={`flex items-center gap-3 ${pct <= 25 && active ? "animate-pulse" : ""}`}>
      <span className={`text-lg font-mono font-bold ${color}`}>
        {mins}:{secs.toString().padStart(2, "0")}
      </span>
      <div className="flex-1 bg-[#0d1117] rounded-full h-2">
        <div
          className={`h-2 rounded-full transition-all duration-1000 ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
