import FancyToggleSwitch from "@components/FancyToggleSwitch";
import HelpText from "@components/HelpText";
import { Label } from "@components/Label";
import { PeerGroupSelector } from "@components/PeerGroupSelector";
import { useApiCall } from "@utils/api";
import { cn } from "@utils/helpers";
import { BirdIcon } from "lucide-react";
import React, { useMemo, useState } from "react";
import { useSWRConfig } from "swr";
import { usePermissions } from "@/contexts/PermissionsProvider";
import useGroupHelper from "@/modules/groups/useGroupHelper";

export type BirdDropSettingsData = {
  enabled: boolean;
  groups: string[];
};

export const BIRDDROP_SETTINGS_URL = "/birddrop/settings";

export function useBirdDropForm(settings?: BirdDropSettingsData) {
  const { mutate } = useSWRConfig();
  const request = useApiCall<BirdDropSettingsData>(BIRDDROP_SETTINGS_URL, true);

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
    mutate(BIRDDROP_SETTINGS_URL);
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

export type BirdDropForm = ReturnType<typeof useBirdDropForm>;

export const BirdDropSettings = ({ form }: { form: BirdDropForm }) => {
  const { permission } = usePermissions();
  if (!form.available) return null;

  return (
    <div>
      <Label>
        <BirdIcon size={15} />
        BirdDrop
      </Label>
      <HelpText>
        Let peers send each other files, folders and clipboard text without
        creating a policy. Each peer must still opt in with{" "}
        <span className={"font-mono text-nb-gray-100 dark:text-white"}>
          netbird up --allow-birddrop
        </span>
        . When off, BirdDrop is refused on every peer, even one that opted in.
      </HelpText>

      <FancyToggleSwitch
        className={"mt-2"}
        value={form.enabled}
        onChange={form.setEnabled}
        data-testid="birddrop-enabled"
        label={"Enable BirdDrop"}
        helpText={
          "When enabled, peers in the allowed groups can reach each other on the BirdDrop port."
        }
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
          <Label>Allowed peer groups</Label>
          <HelpText>
            Peers in these groups can use BirdDrop with each other. At least one
            group is required.
          </HelpText>
          <PeerGroupSelector
            values={form.groups}
            onChange={form.setGroups}
            placeholder="Select peer groups..."
            data-testid="birddrop-groups-selector"
          />
        </div>
      </div>
    </div>
  );
};
