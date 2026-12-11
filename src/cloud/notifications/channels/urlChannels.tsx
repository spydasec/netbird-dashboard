import InlineLink from "@components/InlineLink";
import { Mark } from "@components/ui/Mark";
import { ExternalLinkIcon } from "lucide-react";
import React from "react";
import GoogleChatIcon from "@/assets/icons/GoogleChatIcon";
import GotifyIcon from "@/assets/icons/GotifyIcon";
import MattermostIcon from "@/assets/icons/MattermostIcon";
import NtfyIcon from "@/assets/icons/NtfyIcon";
import RocketChatIcon from "@/assets/icons/RocketChatIcon";
import { NotificationChannelType } from "@/interfaces/NotificationChannel";

// A channel set up with a URL and, for some, a token.
export type UrlChannelConfig = {
  type: NotificationChannelType;
  slug: string;
  name: string;
  Icon: React.ComponentType<{ size?: number }>;
  description: string;
  setupTitle: string;
  setupSteps: React.ReactNode[];
  connectTitle: string;
  connectSteps: React.ReactNode[];
  urlPattern: RegExp;
  urlError: string;
  urlPlaceholder: string;
  token?: { required: boolean; placeholder: string; error: string };
};

// Mirror the server's checks. Self-hosted servers may use http when the server allows it.
const SELF_HOSTED = /^https?:\/\/[^\s/?#]+/i;
const TOKEN = /^[A-Za-z0-9._~+/=-]{1,256}$/;

const docs = (href: string) => (
  <InlineLink href={href} target={"_blank"}>
    Learn more
    <ExternalLinkIcon size={12} />
  </InlineLink>
);

export const URL_CHANNELS: Record<string, UrlChannelConfig> = {
  [NotificationChannelType.Ntfy]: {
    type: NotificationChannelType.Ntfy,
    slug: "ntfy",
    name: "ntfy",
    Icon: NtfyIcon,
    description:
      "Receive NetBird notification events as push notifications on your phone or desktop through ntfy.",
    setupTitle: "Pick a Topic",
    setupSteps: [
      <>
        Install the ntfy app, or use your own ntfy server.{" "}
        {docs("https://docs.ntfy.sh/subscribe/phone/")}
      </>,
      <>
        Subscribe to a hard-to-guess topic, e.g.,{" "}
        <Mark copy={true}>netbird-alerts-7f3k</Mark>. On ntfy.sh, anyone who
        knows the topic can read it
      </>,
    ],
    connectTitle: "Connect the Topic",
    connectSteps: [
      <>
        Enter the topic URL, e.g.,{" "}
        <Mark>https://ntfy.sh/netbird-alerts-7f3k</Mark>
      </>,
      <>
        If the topic is protected, add an <Mark>access token</Mark>
      </>,
    ],
    urlPattern: new RegExp(
      SELF_HOSTED.source + /\/(\S*\/)?[-_A-Za-z0-9]{1,64}$/.source,
      "i",
    ),
    urlError: "Please enter a topic URL, e.g., https://ntfy.sh/my-topic",
    urlPlaceholder: "https://ntfy.sh/my-topic",
    token: {
      required: false,
      placeholder: "Access token (optional)",
      error: "Please enter a valid access token, e.g., tk_...",
    },
  },
  [NotificationChannelType.Gotify]: {
    type: NotificationChannelType.Gotify,
    slug: "gotify",
    name: "Gotify",
    Icon: GotifyIcon,
    description:
      "Receive NetBird notification events on your self-hosted Gotify server.",
    setupTitle: "Create an Application",
    setupSteps: [
      <>
        In Gotify, open <Mark>Apps</Mark> and click{" "}
        <Mark>Create Application</Mark>
      </>,
      <>
        Name it <Mark copy={true}>NetBird</Mark> and copy its <Mark>token</Mark>
        . {docs("https://gotify.net/docs/pushmsg")}
      </>,
    ],
    connectTitle: "Connect the Server",
    connectSteps: [
      <>
        Enter your Gotify server URL, e.g.,{" "}
        <Mark>https://gotify.example.com</Mark>
      </>,
      <>Paste the application token</>,
    ],
    urlPattern: new RegExp(SELF_HOSTED.source + /(\/[^\s?#]*)?$/.source, "i"),
    urlError:
      "Please enter your Gotify server URL, e.g., https://gotify.example.com",
    urlPlaceholder: "https://gotify.example.com",
    token: {
      required: true,
      placeholder: "Application token",
      error: "Please enter the application token from Gotify",
    },
  },
  [NotificationChannelType.GoogleChat]: {
    type: NotificationChannelType.GoogleChat,
    slug: "google-chat",
    name: "Google Chat",
    Icon: GoogleChatIcon,
    description:
      "Receive NetBird notification events directly in a Google Chat space via a webhook.",
    setupTitle: "Add a Webhook to the Space",
    setupSteps: [
      <>
        In Google Chat, open the space and choose{" "}
        <Mark>Apps &amp; integrations</Mark>
      </>,
      <>
        Click <Mark>Add webhooks</Mark>.{" "}
        {docs(
          "https://developers.google.com/workspace/chat/quickstart/webhooks",
        )}
      </>,
    ],
    connectTitle: "Configure the Webhook",
    connectSteps: [
      <>
        Name it <Mark copy={true}>NetBird Notifications</Mark> and click{" "}
        <Mark>Save</Mark>
      </>,
      <>Copy the webhook URL and paste it below.</>,
    ],
    urlPattern:
      /^https:\/\/chat\.googleapis\.com\/v1\/spaces\/[^\s/?#]+\/messages(\?\S*)?$/i,
    urlError:
      "Please enter a Google Chat webhook URL, e.g., https://chat.googleapis.com/v1/spaces/...",
    urlPlaceholder:
      "https://chat.googleapis.com/v1/spaces/.../messages?key=...",
  },
  [NotificationChannelType.Mattermost]: {
    type: NotificationChannelType.Mattermost,
    slug: "mattermost",
    name: "Mattermost",
    Icon: MattermostIcon,
    description:
      "Receive NetBird notification events in a Mattermost channel via an incoming webhook.",
    setupTitle: "Create an Incoming Webhook",
    setupSteps: [
      <>
        In Mattermost, open <Mark>Integrations</Mark> and choose{" "}
        <Mark>Incoming Webhooks</Mark>
      </>,
      <>
        Click <Mark>Add Incoming Webhook</Mark>.{" "}
        {docs("https://developers.mattermost.com/integrate/webhooks/incoming/")}
      </>,
    ],
    connectTitle: "Configure the Webhook",
    connectSteps: [
      <>
        Name it <Mark copy={true}>NetBird Notifications</Mark>, pick the channel
        and click <Mark>Save</Mark>
      </>,
      <>Copy the webhook URL and paste it below.</>,
    ],
    urlPattern: new RegExp(
      SELF_HOSTED.source + /\/(\S*\/)?hooks\/\S+$/.source,
      "i",
    ),
    urlError:
      "Please enter a Mattermost incoming webhook URL, e.g., https://chat.example.com/hooks/...",
    urlPlaceholder: "https://chat.example.com/hooks/...",
  },
  [NotificationChannelType.RocketChat]: {
    type: NotificationChannelType.RocketChat,
    slug: "rocketchat",
    name: "Rocket.Chat",
    Icon: RocketChatIcon,
    description:
      "Receive NetBird notification events in a Rocket.Chat channel via an incoming webhook.",
    setupTitle: "Create an Incoming Webhook",
    setupSteps: [
      <>
        In Rocket.Chat, open <Mark>Administration</Mark>, then{" "}
        <Mark>Integrations</Mark>
      </>,
      <>
        Click <Mark>New</Mark> and choose <Mark>Incoming</Mark>.{" "}
        {docs("https://docs.rocket.chat/docs/integrations")}
      </>,
    ],
    connectTitle: "Configure the Webhook",
    connectSteps: [
      <>
        Enable it, name it <Mark copy={true}>NetBird Notifications</Mark>, pick
        the channel and post as a bot user, then click <Mark>Save</Mark>
      </>,
      <>Copy the webhook URL and paste it below.</>,
    ],
    urlPattern: new RegExp(
      SELF_HOSTED.source + /\/(\S*\/)?hooks\/\S+$/.source,
      "i",
    ),
    urlError:
      "Please enter a Rocket.Chat incoming webhook URL, e.g., https://chat.example.com/hooks/...",
    urlPlaceholder: "https://chat.example.com/hooks/...",
  },
};

export const isValidToken = (token: string) => TOKEN.test(token);
