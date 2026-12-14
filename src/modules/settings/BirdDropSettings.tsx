import { BirdIcon } from "lucide-react";
import React from "react";
import {
  GroupSettingData,
  GroupSettingForm,
  GroupSettingSection,
  useGroupSettingForm,
} from "@/modules/settings/GroupSettingSection";

export type BirdDropSettingsData = GroupSettingData;

export const BIRDDROP_SETTINGS_URL = "/birddrop/settings";

export function useBirdDropForm(settings?: BirdDropSettingsData) {
  return useGroupSettingForm(BIRDDROP_SETTINGS_URL, settings);
}

export const BirdDropSettings = ({ form }: { form: GroupSettingForm }) => (
  <GroupSettingSection
    form={form}
    icon={<BirdIcon size={15} />}
    title={"BirdDrop"}
    help={
      <>
        Let peers send each other files, folders and clipboard text without
        creating a policy. Each peer must still opt in, either with{" "}
        <span className={"font-mono text-nb-gray-100 dark:text-white"}>
          netbird up --allow-birddrop
        </span>{" "}
        or under Settings &gt; Bird Drop &gt; Enable Bird Drop in the NetBird
        app. When off, BirdDrop is refused on every peer, even one that opted
        in.
      </>
    }
    toggleLabel={"Enable BirdDrop"}
    toggleHelp={
      "When enabled, peers can reach each other on the BirdDrop ports only within the same allowed group."
    }
    groupsLabel={"Allowed peer groups"}
    groupsHelp={
      "Each group is separate: peers send only to peers in the same group. At least one group is required."
    }
    testId={"birddrop"}
  />
);
