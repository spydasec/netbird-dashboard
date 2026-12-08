import { SquareTerminalIcon } from "lucide-react";
import React from "react";
import {
  GroupSettingData,
  GroupSettingForm,
  GroupSettingSection,
  useGroupSettingForm,
} from "@/modules/settings/GroupSettingSection";
import { SSH_RECORDING_SETTINGS_URL } from "@/modules/ssh-sessions/SSHSession";

export function useSSHRecordingForm(settings?: GroupSettingData) {
  return useGroupSettingForm(SSH_RECORDING_SETTINGS_URL, settings);
}

export const SSHRecordingSettings = ({ form }: { form: GroupSettingForm }) => (
  <GroupSettingSection
    form={form}
    icon={<SquareTerminalIcon size={15} />}
    title={"SSH Session Recording"}
    help={
      <>
        Record SSH sessions on peers in the chosen groups. Peers stream each
        session&apos;s terminal output, never keystrokes, to the management
        server, and refuse sessions they cannot record. Watch recordings under
        SSH Sessions.
      </>
    }
    toggleLabel={"Record SSH sessions"}
    toggleHelp={
      "When enabled, every SSH session on peers in the selected groups is recorded."
    }
    groupsLabel={"Recorded peer groups"}
    groupsHelp={
      "SSH sessions on peers in these groups are recorded. At least one group is required."
    }
    testId={"ssh-recording"}
  />
);
