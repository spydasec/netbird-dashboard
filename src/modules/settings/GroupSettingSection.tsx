import FancyToggleSwitch from "@components/FancyToggleSwitch";
import HelpText from "@components/HelpText";
import { Label } from "@components/Label";
import { PeerGroupSelector } from "@components/PeerGroupSelector";
import { useApiCall } from "@utils/api";
import { cn } from "@utils/helpers";
import React, { useMemo, useState } from "react";
import { useSWRConfig } from "swr";
import { usePermissions } from "@/contexts/PermissionsProvider";
import useGroupHelper from "@/modules/groups/useGroupHelper";

export type GroupSettingData = {
  enabled: boolean;
  groups: string[];
};

export function useGroupSettingForm(url: string, settings?: GroupSettingData) {
  const { mutate } = useSWRConfig();
  const request = useApiCall<GroupSettingData>(url, true);

  const [enabled, setEnabled] = useState(settings?.enabled ?? false);
  const [groups, setGroups, { save: saveGroups }] = useGroupHelper({
    initial: settings?.groups,
  });
  const groupNames = useMemo(() => groups.map((g) => g.name).sort(), [groups]);

  const save = async () => {
    if (!settings) return;
    const saved = await saveGroups();
    const groupIds = saved.map((g) => g.id).filter(Boolean) as string[];
    await request.put({ enabled, groups: groupIds });
    mutate(url);
  };

  return {
    available: !!settings,
    enabled,
    setEnabled,
    groups,
    setGroups,
    groupNames,
    isValid: !enabled || groups.length > 0,
    save,
  };
}

export type GroupSettingForm = ReturnType<typeof useGroupSettingForm>;

type SectionProps = {
  form: GroupSettingForm;
  icon: React.ReactNode;
  title: string;
  help: React.ReactNode;
  toggleLabel: string;
  toggleHelp: string;
  groupsLabel: string;
  groupsHelp: string;
  testId: string;
};

export const GroupSettingSection = ({
  form,
  icon,
  title,
  help,
  toggleLabel,
  toggleHelp,
  groupsLabel,
  groupsHelp,
  testId,
}: SectionProps) => {
  const { permission } = usePermissions();
  if (!form.available) return null;

  return (
    <div>
      <Label>
        {icon}
        {title}
      </Label>
      <HelpText>{help}</HelpText>

      <FancyToggleSwitch
        className={"mt-2"}
        value={form.enabled}
        onChange={form.setEnabled}
        data-testid={`${testId}-enabled`}
        label={toggleLabel}
        helpText={toggleHelp}
        disabled={!permission.settings.update}
      />

      <div
        className={cn(
          "border border-nb-gray-900 border-t-0 rounded-b-md bg-nb-gray-940 px-[1.28rem] pt-3 pb-5 flex flex-col gap-4 mx-1",
          !form.enabled
            ? "opacity-50 pointer-events-none"
            : "bg-nb-gray-930/80",
        )}
      >
        <div className={"mt-2"}>
          <Label>{groupsLabel}</Label>
          <HelpText>{groupsHelp}</HelpText>
          <PeerGroupSelector
            values={form.groups}
            onChange={form.setGroups}
            placeholder="Select peer groups..."
            data-testid={`${testId}-groups-selector`}
          />
        </div>
      </div>
    </div>
  );
};
