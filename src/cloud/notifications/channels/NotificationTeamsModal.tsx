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
import TeamsIcon from "@/assets/icons/TeamsIcon";
import { NotificationWebhookChannel as TeamsTarget } from "@/interfaces/NotificationChannel";
import { IntegrationModalHeader } from "@/modules/integrations/IntegrationModalHeader";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (target: TeamsTarget) => void;
};

// Mirrors the server's check: a Workflows webhook on a Power Automate host.
const TEAMS_WEBHOOK_URL =
  /^https:\/\/[A-Za-z0-9.-]+\.(logic\.azure\.(com|us)|api\.powerplatform\.(com|us))(:443)?\/(\S*\/)?workflows\/\S+$/i;

export default function NotificationTeamsModal({
  open,
  onOpenChange,
  onSave,
}: Readonly<Props>) {
  return (
    <Modal open={open} onOpenChange={onOpenChange} key={open ? 1 : 0}>
      {open && (
        <TeamsModalContent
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
  onSave: (target: TeamsTarget) => void;
};

function TeamsModalContent({ onSave }: Readonly<ModalContentProps>) {
  const [step, setStep] = useState(0);
  const [url, setUrl] = useState("");

  const urlError = useMemo(() => {
    if (url === "") return "";
    if (!TEAMS_WEBHOOK_URL.test(url.trim())) {
      return "Please enter a Teams Workflows webhook URL, e.g., https://...logic.azure.com:443/workflows/...";
    }
    return "";
  }, [url]);

  const canConnect = !isEmpty(url) && urlError === "";

  const handleConnect = () => {
    onSave({ url: url.trim() });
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
        icon={<TeamsIcon size={28} />}
        title={"Connect NetBird with Microsoft Teams"}
        description={
          "Receive NetBird notification events directly in your Teams channel via a Workflows webhook."
        }
      />

      {step === 0 && (
        <div className={"px-8 py-3 flex flex-col gap-0 mt-4 mb-3"}>
          <p className={"font-medium flex gap-3 items-center text-base"}>
            <PlusCircle size={18} />
            Create a Workflow in Teams
          </p>

          <Steps>
            <Steps.Step step={1}>
              <p className={"font-normal"}>
                In Teams, open the channel, click <Mark>•••</Mark> next to its
                name and choose <Mark>Workflows</Mark>
              </p>
            </Steps.Step>
            <Steps.Step step={2} line={false}>
              <p className={"font-normal"}>
                Pick the template{" "}
                <Mark>Post to a channel when a webhook request is received</Mark>
                .{" "}
                <InlineLink
                  href={
                    "https://support.microsoft.com/en-us/office/create-incoming-webhooks-with-workflows-for-microsoft-teams-8ae491c7-0394-4861-ba59-055e33f75498"
                  }
                  target={"_blank"}
                >
                  Learn more
                  <ExternalLinkIcon size={12} />
                </InlineLink>
              </p>
            </Steps.Step>
          </Steps>
        </div>
      )}

      {step === 1 && (
        <div className={"px-8 py-3 flex flex-col gap-0 mt-4"}>
          <p className={"font-medium flex gap-3 items-center text-base"}>
            <GlobeIcon size={18} />
            Configure the Workflow
          </p>

          <Steps>
            <Steps.Step step={1}>
              <p className={"font-normal"}>
                Name it <Mark copy={true}>NetBird Notifications</Mark>, choose
                the team and channel, then click <Mark>Add workflow</Mark>
              </p>
            </Steps.Step>
            <Steps.Step step={2} line={false}>
              <p className={"font-normal"}>
                Copy the webhook URL Teams shows and paste it below.
              </p>
            </Steps.Step>
          </Steps>

          <div className={"mb-4"}>
            <Input
              autoFocus={true}
              type={"text"}
              className={"w-full"}
              customPrefix={
                <div className={"flex items-center gap-2"}>
                  <GlobeIcon size={14} />
                </div>
              }
              placeholder={"https://prod-00.westus.logic.azure.com:443/workflows/..."}
              value={url}
              error={urlError}
              onChange={(e) => setUrl(e.target.value)}
              data-testid="teams-webhook-url-input"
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
            data-testid="teams-continue"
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
            data-testid="teams-connect"
          >
            <Repeat size={16} />
            Connect
          </Button>
        )}
      </ModalFooter>
    </ModalContent>
  );
}
