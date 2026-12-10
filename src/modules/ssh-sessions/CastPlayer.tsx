"use client";

import "asciinema-player/dist/bundle/asciinema-player.css";
import { create } from "asciinema-player";
import React, { useEffect, useRef } from "react";

type Props =
  | { cast: string; liveUrl?: undefined }
  | { cast?: undefined; liveUrl: string };

export default function CastPlayer({ cast, liveUrl }: Readonly<Props>) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    // A ws:// or wss:// URL makes the player follow the session as it happens.
    const player = create(
      liveUrl ?? { data: cast ?? "" },
      containerRef.current,
      {
        terminalFontSize: "small",
        fit: "both",
        theme: "tango",
        autoPlay: !!liveUrl,
      },
    );
    return () => player.dispose();
  }, [cast, liveUrl]);

  return (
    <div className={"relative"}>
      {liveUrl && (
        <span
          className={
            "absolute top-2 right-2 z-10 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-white bg-red-600 rounded-sm px-2 py-1"
          }
        >
          <span className={"w-1.5 h-1.5 rounded-full bg-white animate-pulse"} />
          Live
        </span>
      )}
      <div
        ref={containerRef}
        // fit "both" scales the terminal into this box, so it always fits on screen.
        className={
          "h-[calc(100vh-260px)] min-h-[320px] rounded-md border border-nb-gray-900 overflow-hidden bg-nb-gray-920"
        }
      />
    </div>
  );
}
