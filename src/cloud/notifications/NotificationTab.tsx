import Card from "@components/Card";
import InlineLink from "@components/InlineLink";
import Paragraph from "@components/Paragraph";
import { SkeletonNotificationSettings } from "@components/skeletons/SkeletonNotificationSettings";
import { SmallBadge } from "@components/ui/SmallBadge";
import { VerticalTabs } from "@components/VerticalTabs";
import * as Tabs from "@radix-ui/react-tabs";
import { ExternalLinkIcon, MessageSquareDot } from "lucide-react";
import React from "react";
import { NotificationEmailChannel } from "@/cloud/notifications/channels/NotificationEmailChannel";
import { NotificationDiscordChannel } from "@/cloud/notifications/channels/NotificationDiscordChannel";
import { NotificationSlackChannel } from "@/cloud/notifications/channels/NotificationSlackChannel";
import { NotificationTeamsChannel } from "@/cloud/notifications/channels/NotificationTeamsChannel";
import { NotificationTelegramChannel } from "@/cloud/notifications/channels/NotificationTelegramChannel";
import { NotificationUrlChannel } from "@/cloud/notifications/channels/NotificationUrlChannel";
import { NotificationWebhookChannel } from "@/cloud/notifications/channels/NotificationWebhookChannel";
import { URL_CHANNELS } from "@/cloud/notifications/channels/urlChannels";
import { NotificationChannelListItem } from "@/cloud/notifications/NotificationChannelListItem";
import NotificationProvider, {
  useNotifications,
} from "@/cloud/notifications/NotificationProvider";
import { usePermissions } from "@/contexts/PermissionsProvider";
import useUrlTab from "@/hooks/useUrlTab";
import {
  NOTIFICATION_CHANNELS_DOCS_LINK,
  NotificationChannelType,
} from "@/interfaces/NotificationChannel";

const NotificationsOverview = ({
  onSelectChannel,
}: {
  onSelectChannel: (value: string) => void;
}) => {
  const { getFirstChannelByType } = useNotifications();
  const { permission } = usePermissions();
  const canUpdate = permission?.settings?.update ?? false;

  const emailChannel = getFirstChannelByType(NotificationChannelType.Email);
  const webhookChannel = getFirstChannelByType(NotificationChannelType.Webhook);
  const slackChannel = getFirstChannelByType(NotificationChannelType.Slack);
  const discordChannel = getFirstChannelByType(NotificationChannelType.Discord);
  const teamsChannel = getFirstChannelByType(NotificationChannelType.Teams);
  const telegramChannel = getFirstChannelByType(NotificationChannelType.Telegram);

  return (
    <div className={"p-default py-6 max-w-2xl"}>
      <div className={"flex items-start justify-between -mt-1"}>
        <div>
          <h1>Notifications</h1>
          <Paragraph className={"block"}>
            Get notified when important events happen.{" "}
            <InlineLink
              href={NOTIFICATION_CHANNELS_DOCS_LINK}
              target={"_blank"}
            >
              Learn more
              <ExternalLinkIcon size={12} />
            </InlineLink>
          </Paragraph>
        </div>
      </div>
      <Card
        className={
          "w-full flex flex-col mt-6 border-nb-gray-920 dark:border-nb-gray-920 bg-nb-gray-940 p-1.5"
        }
      >
        <NotificationChannelListItem
          type={NotificationChannelType.Email}
          channel={emailChannel}
          onClick={() => onSelectChannel(NotificationChannelType.Email)}
          disabled={!canUpdate && !emailChannel}
        />
        <NotificationChannelListItem
          type={NotificationChannelType.Webhook}
          channel={webhookChannel}
          onClick={() => onSelectChannel(NotificationChannelType.Webhook)}
          disabled={!canUpdate && !webhookChannel}
        />
        <NotificationChannelListItem
          type={NotificationChannelType.Slack}
          channel={slackChannel}
          onClick={() => onSelectChannel(NotificationChannelType.Slack)}
          disabled={!canUpdate && !slackChannel}
        />
        <NotificationChannelListItem
          type={NotificationChannelType.Discord}
          channel={discordChannel}
          onClick={() => onSelectChannel(NotificationChannelType.Discord)}
          disabled={!canUpdate && !discordChannel}
        />
        <NotificationChannelListItem
          type={NotificationChannelType.Teams}
          channel={teamsChannel}
          onClick={() => onSelectChannel(NotificationChannelType.Teams)}
          disabled={!canUpdate && !teamsChannel}
        />
        <NotificationChannelListItem
          type={NotificationChannelType.Telegram}
          channel={telegramChannel}
          onClick={() => onSelectChannel(NotificationChannelType.Telegram)}
          disabled={!canUpdate && !telegramChannel}
        />
        {Object.values(URL_CHANNELS).map(({ type }) => {
          const channel = getFirstChannelByType(type);
          return (
            <NotificationChannelListItem
              key={type}
              type={type}
              channel={channel}
              onClick={() => onSelectChannel(type)}
              disabled={!canUpdate && !channel}
            />
          );
        })}
      </Card>
    </div>
  );
};

export const NotificationTab = () => {
  const { permission } = usePermissions();
  const [channel, setChannel] = useUrlTab(
    [
      NotificationChannelType.Email,
      NotificationChannelType.Webhook,
      NotificationChannelType.Slack,
      NotificationChannelType.Discord,
      NotificationChannelType.Teams,
      NotificationChannelType.Telegram,
      ...Object.values(URL_CHANNELS).map(({ type }) => type),
    ],
    "",
    "channel",
  );

  const canView = permission?.settings?.read;
  if (!canView) return;

  return (
    <NotificationProvider>
      <Tabs.Content value={"notifications"} className={"w-full"}>
        <NotificationTabContent
          channel={channel}
          onSelectChannel={setChannel}
        />
      </Tabs.Content>
    </NotificationProvider>
  );
};

const NotificationTabContent = ({
  channel,
  onSelectChannel,
}: {
  channel: string;
  onSelectChannel: (value: string) => void;
}) => {
  const { isLoading } = useNotifications();

  if (isLoading) return <SkeletonNotificationSettings />;

  if (channel === NotificationChannelType.Email)
    return <NotificationEmailChannelPage />;
  if (channel === NotificationChannelType.Webhook)
    return <NotificationWebhookChannelPage />;
  if (channel === NotificationChannelType.Slack)
    return <NotificationSlackChannelPage />;
  if (channel === NotificationChannelType.Discord)
    return <NotificationDiscordChannelPage />;
  if (channel === NotificationChannelType.Teams)
    return <NotificationTeamsChannelPage />;
  if (channel === NotificationChannelType.Telegram)
    return <NotificationTelegramChannelPage />;
  if (URL_CHANNELS[channel])
    return <NotificationUrlChannelPage type={channel} />;
  return <NotificationsOverview onSelectChannel={onSelectChannel} />;
};

const NotificationEmailChannelPage = () => {
  const { getFirstChannelByType } = useNotifications();
  const channel = getFirstChannelByType(NotificationChannelType.Email);
  if (!channel) return null;
  return <NotificationEmailChannel channel={channel} />;
};

const NotificationWebhookChannelPage = () => {
  const { getFirstChannelByType } = useNotifications();
  const channel = getFirstChannelByType(NotificationChannelType.Webhook);
  if (!channel) return null;
  return <NotificationWebhookChannel channel={channel} />;
};

const NotificationSlackChannelPage = () => {
  const { getFirstChannelByType } = useNotifications();
  const channel = getFirstChannelByType(NotificationChannelType.Slack);
  if (!channel) return null;
  return <NotificationSlackChannel channel={channel} />;
};

export const NotificationsTabTrigger = () => {
  const { permission } = usePermissions();

  const canView = permission?.settings?.read;
  if (!canView) return;

  return (
    <VerticalTabs.Trigger value="notifications">
      <MessageSquareDot size={14} />
      Notifications
      <SmallBadge
        text={"Beta"}
        variant={"sky"}
        className={"text-[8px] leading-none py-[3px] px-[5px]"}
        textClassName={"top-0"}
      />
    </VerticalTabs.Trigger>
  );
};

const NotificationDiscordChannelPage = () => {
  const { getFirstChannelByType } = useNotifications();
  const channel = getFirstChannelByType(NotificationChannelType.Discord);
  if (!channel) return null;
  return <NotificationDiscordChannel channel={channel} />;
};

const NotificationTeamsChannelPage = () => {
  const { getFirstChannelByType } = useNotifications();
  const channel = getFirstChannelByType(NotificationChannelType.Teams);
  if (!channel) return null;
  return <NotificationTeamsChannel channel={channel} />;
};

const NotificationTelegramChannelPage = () => {
  const { getFirstChannelByType } = useNotifications();
  const channel = getFirstChannelByType(NotificationChannelType.Telegram);
  if (!channel) return null;
  return <NotificationTelegramChannel channel={channel} />;
};

const NotificationUrlChannelPage = ({ type }: { type: string }) => {
  const { getFirstChannelByType } = useNotifications();
  const config = URL_CHANNELS[type];
  const channel = getFirstChannelByType(config.type);
  if (!channel) return null;
  return <NotificationUrlChannel channel={channel} config={config} />;
};
