import Button from "@components/Button";
import InlineLink from "@components/InlineLink";
import { Input } from "@components/Input";
import {
  Modal,
  ModalClose,
  ModalContent,
  ModalFooter,
} from "@components/modal/Modal";
import Steps from "@components/Steps";
import { GradientFadedBackground } from "@components/ui/GradientFadedBackground";
import { Mark } from "@components/ui/Mark";
import { IconArrowLeft, IconArrowRight } from "@tabler/icons-react";
import { cn } from "@utils/helpers";
import { isEmpty } from "lodash";
import { ExternalLinkIcon, GlobeIcon, PlusCircle, Repeat } from "lucide-react";
import React, { useMemo, useState } from "react";
import TelegramIcon from "@/assets/icons/TelegramIcon";
import { NotificationTelegramChannel as TelegramTarget } from "@/interfaces/NotificationChannel";
import { IntegrationModalHeader } from "@/modules/integrations/IntegrationModalHeader";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (target: TelegramTarget) => void;
};

// Mirror the server's checks.
const BOT_TOKEN = /^[0-9]{5,15}:[A-Za-z0-9_-]{30,64}$/;
const CHAT_ID = /^(-?[0-9]{1,20}|@[A-Za-z][A-Za-z0-9_]{4,31})$/;

export default function NotificationTelegramModal({
  open,
  onOpenChange,
  onSave,
}: Readonly<Props>) {
  return (
    <Modal open={open} onOpenChange={onOpenChange} key={open ? 1 : 0}>
      {open && (
        <TelegramModalContent
          onSave={(target) => {
            onSave(target);
            onOpenChange(false);
          }}
        />
      )}
    </Modal>
  );
}

type ModalContentProps = {
  onSave: (target: TelegramTarget) => void;
};

function TelegramModalContent({ onSave }: Readonly<ModalContentProps>) {
  const [step, setStep] = useState(0);
  const [token, setToken] = useState("");
  const [chatId, setChatId] = useState("");

  const tokenError = useMemo(() => {
    if (token === "" || BOT_TOKEN.test(token.trim())) return "";
    return "Please enter the token @BotFather gave you, e.g., 123456789:AA...";
  }, [token]);

  const chatError = useMemo(() => {
    if (chatId === "" || CHAT_ID.test(chatId.trim())) return "";
    return "Please enter a chat ID such as -1001234567890, or a channel's @username";
  }, [chatId]);

  const canConnect =
    !isEmpty(token) && !isEmpty(chatId) && tokenError === "" && chatError === "";

  const handleConnect = () => {
    onSave({ bot_token: token.trim(), chat_id: chatId.trim() });
  };

  const maxSteps = 2;

  return (
    <ModalContent
      maxWidthClass={cn("relative", "max-w-xl")}
      showClose={true}
      onEscapeKeyDown={(e) => step > 0 && e.preventDefault()}
      onInteractOutside={(e) => step > 0 && e.preventDefault()}
      onPointerDownOutside={(e) => step > 0 && e.preventDefault()}
    >
      <GradientFadedBackground />

      <div className={"flex gap-2 w-full items-center justify-center mb-4"}>
        {Array.from({ length: maxSteps }).map((_, index) => (
          <div
            key={index}
            className={cn(
              "w-8 h-1 rounded-full bg-nb-gray-800",
              step >= index + 1 && "bg-netbird",
            )}
          />
        ))}
      </div>

      <IntegrationModalHeader
        icon={<TelegramIcon size={28} />}
        title={"Connect NetBird with Telegram"}
        description={
          "Receive NetBird notification events in a Telegram chat through your own bot."
        }
      />

      {step === 0 && (
        <div className={"px-8 py-3 flex flex-col gap-0 mt-4 mb-3"}>
          <p className={"font-medium flex gap-3 items-center text-base"}>
            <PlusCircle size={18} />
            Create a Telegram Bot
          </p>

          <Steps>
            <Steps.Step step={1}>
              <p className={"font-normal"}>
                In Telegram, open{" "}
                <InlineLink href={"https://t.me/BotFather"} target={"_blank"}>
                  @BotFather
                  <ExternalLinkIcon size={12} />
                </InlineLink>{" "}
                and send <Mark>/newbot</Mark>
              </p>
            </Steps.Step>
            <Steps.Step step={2} line={false}>
              <p className={"font-normal"}>
                Name it <Mark copy={true}>NetBird Notifications</Mark>, choose a
                username, and copy the <Mark>token</Mark> BotFather sends you
              </p>
            </Steps.Step>
          </Steps>
        </div>
      )}

      {step === 1 && (
        <div className={"px-8 py-3 flex flex-col gap-0 mt-4"}>
          <p className={"font-medium flex gap-3 items-center text-base"}>
            <GlobeIcon size={18} />
            Connect the Bot to a Chat
          </p>

          <Steps>
            <Steps.Step step={1}>
              <p className={"font-normal"}>
                Add the bot to the group or channel that should receive
                notifications. In a channel, make it an <Mark>admin</Mark>
              </p>
            </Steps.Step>
            <Steps.Step step={2} line={false}>
              <p className={"font-normal"}>
                Send a message in the chat, then open{" "}
                <Mark>https://api.telegram.org/bot&lt;token&gt;/getUpdates</Mark>{" "}
                and copy <Mark>chat.id</Mark>. A public channel can use its{" "}
                <Mark>@username</Mark> instead
              </p>
            </Steps.Step>
          </Steps>

          <div className={"mb-4 flex flex-col gap-3"}>
            <Input
              autoFocus={true}
              type={"password"}
              className={"w-full"}
              customPrefix={<span className={"text-xs"}>Token</span>}
              placeholder={"123456789:AA..."}
              value={token}
              error={tokenError}
              onChange={(e) => setToken(e.target.value)}
              data-testid="telegram-bot-token-input"
            />
            <Input
              type={"text"}
              className={"w-full"}
              customPrefix={<span className={"text-xs"}>Chat ID</span>}
              placeholder={"-1001234567890"}
              value={chatId}
              error={chatError}
              onChange={(e) => setChatId(e.target.value)}
              data-testid="telegram-chat-id-input"
            />
          </div>
        </div>
      )}

      <ModalFooter className={"items-center gap-4"}>
        {step === 0 && (
          <ModalClose asChild={true}>
            <Button variant={"secondary"} className={"w-full"}>
              Cancel
            </Button>
          </ModalClose>
        )}
        {step > 0 && (
          <Button
            variant={"secondary"}
            className={"w-full"}
            onClick={() => setStep(step - 1)}
          >
            <IconArrowLeft size={16} />
            Back
          </Button>
        )}
        {step < maxSteps - 1 && (
          <Button
            variant={"primary"}
            className={"w-full"}
            onClick={() => setStep(step + 1)}
            data-testid="telegram-continue"
          >
            Continue
            <IconArrowRight size={16} />
          </Button>
        )}
        {step === maxSteps - 1 && (
          <Button
            variant={"primary"}
            className={"w-full"}
            disabled={!canConnect}
            onClick={handleConnect}
            data-testid="telegram-connect"
          >
            <Repeat size={16} />
            Connect
          </Button>
        )}
      </ModalFooter>
    </ModalContent>
  );
}
