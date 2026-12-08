"use client";

import Paragraph from "@components/Paragraph";
import { RestrictedAccess } from "@components/ui/RestrictedAccess";
import { usePortalElement } from "@hooks/usePortalElement";
import dayjs from "dayjs";
import React, { useMemo } from "react";
import ServerPaginationProvider from "@/contexts/ServerPaginationProvider";
import PageContainer from "@/layouts/PageContainer";
import { SSH_SESSIONS_URL } from "@/modules/ssh-sessions/SSHSession";
import SSHSessionsTable from "@/modules/ssh-sessions/SSHSessionsTable";
import { useCanWatchSSHSessions } from "@/modules/ssh-sessions/useCanWatchSSHSessions";

export default function SSHSessionsPage() {
  const canWatch = useCanWatchSSHSessions();
  const { ref: headingRef, portalTarget } =
    usePortalElement<HTMLHeadingElement>();

  const defaultFilters = useMemo(
    () => ({
      start_date: dayjs().subtract(7, "day").startOf("day").toISOString(),
      end_date: dayjs().endOf("day").toISOString(),
    }),
    [],
  );

  return (
    <PageContainer>
      <div className="p-default py-6">
        <h1 ref={headingRef}>SSH Sessions</h1>
        <Paragraph>
          Recordings of SSH sessions on peers whose groups require recording.
          Only terminal output is recorded, never keystrokes, and every
          recording you open is written to the audit log.
        </Paragraph>
      </div>

      <RestrictedAccess page="SSH Sessions" hasAccess={canWatch}>
        <ServerPaginationProvider
          url={SSH_SESSIONS_URL}
          defaultPageSize={25}
          defaultFilters={defaultFilters}
        >
          <SSHSessionsTable headingTarget={portalTarget} />
        </ServerPaginationProvider>
      </RestrictedAccess>
    </PageContainer>
  );
}
