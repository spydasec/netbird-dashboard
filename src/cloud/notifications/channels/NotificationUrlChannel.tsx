import * as React from "react";
import { useState } from "react";
import Breadcrumbs from "@components/Breadcrumbs";
import Button from "@components/Button";
import Card from "@components/Card";
import TruncatedText from "@components/ui/TruncatedText";
import { cn } from "@utils/helpers";
import { MessageSquareDot, Link2Off, MoreVertical, Repeat } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@components/DropdownMenu";
import { notify } from "@components/Notification";
import { NotificationEventTypes } from "@/cloud/notifications/NotificationEventTypes";
import {
  NotificationChannel,
  NotificationEventType,
  NotificationTokenUrlChannel as UrlTarget,
} from "@/interfaces/NotificationChannel";
import { useNotifications } from "@/cloud/notifications/NotificationProvider";
import { useDialog } from "@/contexts/DialogProvider";
import { usePermissions } from "@/contexts/PermissionsProvider";
import NotificationUrlModal from "@/cloud/notifications/channels/NotificationUrlModal";
import { UrlChannelConfig } from "@/cloud/notifications/channels/urlChannels";

type Props = {
  channel: NotificationChannel;
  config: UrlChannelConfig;
};

export const NotificationUrlChannel = ({ channel, config }: Props) => {
  const { name, Icon } = config;
  const { updateChannel, toggleType } = useNotifications();
  const { confirm } = useDialog();
  const { permission } = usePermissions();
  const canUpdate = permission?.settings?.update ?? false;
  const [modalOpen, setModalOpen] = useState(false);

  const target = channel.target as UrlTarget | undefined;
  const isConnected = !!target?.url;

  const handleSave = (newTarget: UrlTarget) => {
    const isNew = !isConnected;
    notify({
      title: `${name} Notifications`,
      description: isNew
        ? `${name} has been successfully connected.`
        : `${name} configuration has been successfully updated.`,
      promise: updateChannel({ ...channel, enabled: true, target: newTarget }),
      loadingMessage: isNew ? `Connecting ${name}...` : `Updating ${name}...`,
    });
  };

  const handleDisconnect = async () => {
    const choice = await confirm({
      title: `Disconnect ${name}`,
      description: `Are you sure you want to disconnect ${name}? You will no longer receive notifications in ${name}.`,
      confirmText: "Disconnect",
      cancelText: "Cancel",
      type: "danger",
    });
    if (!choice) return;
    notify({
      title: `${name} Notifications`,
      description: `${name} has been successfully disconnected.`,
      promise: updateChannel({
        ...channel,
        enabled: false,
        target: undefined,
      }),
      loadingMessage: `Disconnecting ${name}...`,
    });
  };

  const handleToggleType = (eventType: NotificationEventType) => {
    toggleType(channel, eventType);
  };

  return (
    <div className={"p-default py-6 max-w-2xl"}>
      <Breadcrumbs>
        <Breadcrumbs.Item
          href={"/settings?tab=notifications"}
          label={"Notifications"}
          icon={<MessageSquareDot size={14} />}
        />
        <Breadcrumbs.Item
          href={`/settings?tab=notifications&channel=${config.type}`}
          label={name}
          icon={<Icon size={14} />}
          active
        />
      </Breadcrumbs>
      <div className={"flex items-start justify-between"}>
        <div className={"flex gap-3 items-center"}>
          <h1>{name}</h1>
        </div>
      </div>
      <div className={"flex flex-col gap-8 mt-4"}>
        <Card
          className={
            "w-full flex items-center gap-4 border-nb-gray-910 dark:border-nb-gray-910 bg-nb-gray-935 px-5 py-4"
          }
        >
          <div
            className={cn(
              "bg-nb-gray-910 rounded-md flex items-center justify-center relative",
              "h-10 w-10 shrink-0",
            )}
          >
            <Icon size={16} />
            <div
              className={cn(
                "h-2 w-2 rounded-full absolute bottom-0 right-0 z-10",
                isConnected ? "bg-green-500" : "bg-nb-gray-700",
              )}
            ></div>
            <div
              className={
                "h-3 w-3 bg-nb-gray-935 rounded-tl-lg rounded-br absolute bottom-0 right-0"
              }
            ></div>
          </div>
          <div className={"flex items-start flex-col flex-1 min-w-0 pr-10"}>
            <p className={"font-medium text-sm"}>{name}</p>
            {isConnected ? (
              <TruncatedText
                text={target?.url}
                maxWidth={"100%"}
                className={"text-xs text-nb-gray-300 mt-0.5"}
              />
            ) : (
              <span className={"text-xs text-nb-gray-300 mt-0.5"}>
                Not Connected
              </span>
            )}
          </div>
          {isConnected ? (
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild={true}>
                <Button
                  variant={"secondary"}
                  size={"xs"}
                  className={"px-2!"}
                  data-testid={`${config.slug}-actions`}
                >
                  <MoreVertical size={14} className={"shrink-0"} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className={"w-auto min-w-35"} align="end">
                <DropdownMenuItem
                  onClick={handleDisconnect}
                  variant={"danger"}
                  disabled={!canUpdate}
                  data-testid={`${config.slug}-disconnect`}
                >
                  <div className={"flex gap-3 items-center"}>
                    <Link2Off size={14} className={"shrink-0"} />
                    Disconnect
                  </div>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              variant={"primary"}
              size={"xs"}
              className={"px-3!"}
              onClick={() => setModalOpen(true)}
              disabled={!canUpdate}
              data-testid={`${config.slug}-channel-connect`}
            >
              <Repeat size={13} />
              Connect
            </Button>
          )}
        </Card>

        <NotificationEventTypes
          event_types={channel.event_types}
          onToggle={handleToggleType}
          disabled={!canUpdate}
        />
      </div>

      <NotificationUrlModal
        config={config}
        open={modalOpen}
        onOpenChange={setModalOpen}
        onSave={handleSave}
      />
    </div>
  );
};
