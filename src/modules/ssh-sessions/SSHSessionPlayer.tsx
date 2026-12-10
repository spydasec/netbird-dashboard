"use client";

import { useApiCall } from "@utils/api";
import loadConfig from "@utils/config";
import dynamic from "next/dynamic";
import React, { useEffect, useState } from "react";
import {
  SSH_SESSIONS_URL,
  SSHSession,
} from "@/modules/ssh-sessions/SSHSession";

const CastPlayer = dynamic(() => import("@/modules/ssh-sessions/CastPlayer"), {
  ssr: false,
});

export default function SSHSessionPlayer({
  session,
}: Readonly<{ session: SSHSession }>) {
  return session.status === "recording" ? (
    <LiveRecording key={`live-${session.id}`} sessionId={session.id} />
  ) : (
    <Recording key={`rec-${session.id}`} sessionId={session.id} />
  );
}

function Recording({ sessionId }: Readonly<{ sessionId: string }>) {
  const request = useApiCall<Blob>(SSH_SESSIONS_URL, true, { blob: true });
  const [cast, setCast] = useState<string>();
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    request
      .get(`/${sessionId}/recording`)
      .then((blob) => blob.text())
      .then((text) => !cancelled && setCast(text))
      .catch(() => !cancelled && setError(true));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  if (error) {
    return (
      <p className={"text-sm text-red-400"}>
        The recording could not be loaded.
      </p>
    );
  }
  if (!cast) {
    return <p className={"text-sm text-nb-gray-400"}>Loading recording…</p>;
  }
  return <CastPlayer cast={cast} />;
}

function LiveRecording({ sessionId }: Readonly<{ sessionId: string }>) {
  const request = useApiCall<{ ticket: string }>(SSH_SESSIONS_URL, true);
  const [liveUrl, setLiveUrl] = useState<string>();
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    request
      .post(undefined, `/${sessionId}/live-ticket`)
      .then(({ ticket }) => !cancelled && setLiveUrl(liveSocketUrl(ticket)))
      .catch(() => !cancelled && setError(true));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  if (error) {
    return (
      <p className={"text-sm text-red-400"}>
        The live view could not be opened. The session may have just ended.
      </p>
    );
  }
  if (!liveUrl) {
    return <p className={"text-sm text-nb-gray-400"}>Connecting…</p>;
  }
  return <CastPlayer liveUrl={liveUrl} />;
}

function liveSocketUrl(ticket: string): string {
  const origin = loadConfig().apiOrigin || window.location.origin;
  const url = new URL(
    `/api/ssh-recording/live/${encodeURIComponent(ticket)}`,
    origin,
  );
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  return url.toString();
}
