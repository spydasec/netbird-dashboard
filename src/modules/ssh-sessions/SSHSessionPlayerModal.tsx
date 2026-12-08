"use client";

import { Modal, ModalContent } from "@components/modal/Modal";
import ModalHeader from "@components/modal/ModalHeader";
import { useApiCall } from "@utils/api";
import loadConfig from "@utils/config";
import dayjs from "dayjs";
import { SquareTerminalIcon } from "lucide-react";
import dynamic from "next/dynamic";
import React, { useEffect, useState } from "react";
import {
  SSH_SESSIONS_URL,
  SSHSession,
} from "@/modules/ssh-sessions/SSHSession";

const CastPlayer = dynamic(() => import("@/modules/ssh-sessions/CastPlayer"), {
  ssr: false,
});

type Props = {
  session?: SSHSession;
  onClose: () => void;
};

export default function SSHSessionPlayerModal({
  session,
  onClose,
}: Readonly<Props>) {
  const from =
    session?.source_peer_name || session?.source_peer_ip || "unknown";
  return (
    <Modal open={!!session} onOpenChange={(open) => !open && onClose()}>
      <ModalContent maxWidthClass={"max-w-5xl"}>
        <ModalHeader
          icon={<SquareTerminalIcon size={18} />}
          title={`${session?.os_username}@${session?.peer_name}`}
          description={`From ${from}${
            session?.user_email ? ` (${session.user_email})` : ""
          }, started ${dayjs(session?.started_at).format(
            "D MMM YYYY, HH:mm:ss",
          )}`}
          color={"netbird"}
        />
        <div className={"px-8 pb-8"}>
          {session?.status === "recording" && (
            <LiveRecording key={session.id} sessionId={session.id} />
          )}
          {session && session.status !== "recording" && (
            <Recording key={session.id} sessionId={session.id} />
          )}
        </div>
      </ModalContent>
    </Modal>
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
