"use client";

import Breadcrumbs from "@components/Breadcrumbs";
import FullScreenLoading from "@components/ui/FullScreenLoading";
import { PageNotFound } from "@components/ui/PageNotFound";
import { RestrictedAccess } from "@components/ui/RestrictedAccess";
import useRedirect from "@hooks/useRedirect";
import useFetchApi from "@utils/api";
import dayjs from "dayjs";
import { SquareTerminalIcon } from "lucide-react";
import { useSearchParams } from "next/navigation";
import React from "react";
import PageContainer from "@/layouts/PageContainer";
import {
  SSH_SESSIONS_URL,
  SSHSession,
} from "@/modules/ssh-sessions/SSHSession";
import SSHSessionPlayer from "@/modules/ssh-sessions/SSHSessionPlayer";
import { useCanWatchSSHSessions } from "@/modules/ssh-sessions/useCanWatchSSHSessions";

export default function SSHSessionPage() {
  const canWatch = useCanWatchSSHSessions();
  const sessionId = useSearchParams().get("id");
  useRedirect("/events/ssh", false, !sessionId);

  // Polled while live, so the page switches to the replay once the session ends.
  const { data: session, error } = useFetchApi<SSHSession>(
    `${SSH_SESSIONS_URL}/${sessionId}`,
    true,
    false,
    !!sessionId && canWatch,
    {
      refreshInterval: (latest?: SSHSession) =>
        latest?.status === "recording" ? 5000 : 0,
    },
  );

  if (!canWatch) {
    return (
      <PageContainer>
        <RestrictedAccess page={"SSH Session"} hasAccess={false} />
      </PageContainer>
    );
  }
  if (error) {
    return (
      <PageNotFound
        title={error?.message}
        description={
          "The SSH session you are looking for cannot be found. Its recording may have been deleted by the retention policy."
        }
      />
    );
  }
  if (!session) return <FullScreenLoading />;

  const from = session.source_peer_name || session.source_peer_ip || "unknown";
  return (
    <PageContainer>
      <div className={"p-default py-6"}>
        <Breadcrumbs>
          <Breadcrumbs.Item
            href={"/events/ssh"}
            label={"SSH Sessions"}
            icon={<SquareTerminalIcon size={13} />}
          />
          <Breadcrumbs.Item
            label={`${session.os_username}@${session.peer_name}`}
            active
          />
        </Breadcrumbs>
        <h1>
          {session.os_username}@{session.peer_name}
        </h1>
        <p className={"text-sm text-nb-gray-400 mt-1"}>
          From {from}
          {session.user_email ? ` (${session.user_email})` : ""}, started{" "}
          {dayjs(session.started_at).format("D MMM YYYY, HH:mm:ss")}
          {session.ended_at
            ? `, ended ${dayjs(session.ended_at).format("HH:mm:ss")}`
            : ""}
        </p>
        <div className={"mt-6"}>
          <SSHSessionPlayer session={session} />
        </div>
      </div>
    </PageContainer>
  );
}
