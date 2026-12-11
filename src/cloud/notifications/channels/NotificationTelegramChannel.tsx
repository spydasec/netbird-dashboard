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
import TelegramIcon from "@/assets/icons/TelegramIcon";
import { NotificationEventTypes } from "@/cloud/notifications/NotificationEventTypes";
import {
  NotificationChannel,
  NotificationEventType,
  NotificationTelegramChannel as TelegramTarget,
} from "@/interfaces/NotificationChannel";
import { useNotifications } from "@/cloud/notifications/NotificationProvider";
import { useDialog } from "@/contexts/DialogProvider";
import { usePermissions } from "@/contexts/PermissionsProvider";
import NotificationTelegramModal from "@/cloud/notifications/channels/NotificationTelegramModal";

type Props = {
  channel: NotificationChannel;
};

export const NotificationTelegramChannel = ({ channel }: Props) => {
  const { updateChannel, toggleType } = useNotifications();
  const { confirm } = useDialog();
  const { permission } = usePermissions();
  const canUpdate = permission?.settings?.update ?? false;
  const [modalOpen, setModalOpen] = useState(false);

  const target = channel.target as TelegramTarget | undefined;
  const isConnected = !!target?.chat_id;

  const handleSave = (newTarget: TelegramTarget) => {
    const isNew = !isConnected;
    notify({
      title: "Telegram Notifications",
      description: isNew
        ? "Telegram has been successfully connected."
        : "Telegram configuration has been successfully updated.",
      promise: updateChannel({ ...channel, enabled: true, target: newTarget }),
      loadingMessage: isNew ? "Connecting Telegram..." : "Updating Telegram...",
    });
  };

  const handleDisconnect = async () => {
    const choice = await confirm({
      title: "Disconnect Telegram",
      description:
        "Are you sure you want to disconnect Telegram? You will no longer receive notifications in your Telegram chat.",
      confirmText: "Disconnect",
      cancelText: "Cancel",
      type: "danger",
    });
    if (!choice) return;
    notify({
      title: "Telegram Notifications",
      description: "Telegram has been successfully disconnected.",
      promise: updateChannel({
        ...channel,
        enabled: false,
        target: undefined,
      }),
      loadingMessage: "Disconnecting Telegram...",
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
          href={"/settings?tab=notifications&channel=telegram"}
          label={"Telegram"}
          icon={<TelegramIcon size={14} />}
          active
        />
      </Breadcrumbs>
      <div className={"flex items-start justify-between"}>
        <div className={"flex gap-3 items-center"}>
          <h1>Telegram</h1>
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
            <TelegramIcon size={16} />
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
            <p className={"font-medium text-sm"}>Telegram</p>
            {isConnected ? (
              <TruncatedText
                text={`Chat ${target?.chat_id}`}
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
                  data-testid="telegram-actions"
                >
                  <MoreVertical size={14} className={"shrink-0"} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className={"w-auto min-w-35"}
                align="end"
              >
                <DropdownMenuItem
                  onClick={handleDisconnect}
                  variant={"danger"}
                  disabled={!canUpdate}
                  data-testid="telegram-disconnect"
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
              data-testid="telegram-channel-connect"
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

      <NotificationTelegramModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        onSave={handleSave}
      />
    </div>
  );
};
