"use client";

import "asciinema-player/dist/bundle/asciinema-player.css";
import { create } from "asciinema-player";
import React, { useEffect, useRef } from "react";

export default function CastPlayer({ cast }: Readonly<{ cast: string }>) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const player = create({ data: cast }, containerRef.current, {
      terminalFontSize: "small",
      fit: "width",
      theme: "tango",
    });
    return () => player.dispose();
  }, [cast]);

  return (
    <div
      ref={containerRef}
      className={
        "rounded-md border border-nb-gray-900 overflow-hidden bg-nb-gray-920"
      }
    />
  );
}
