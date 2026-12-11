import Button from "@components/Button";
import { Input } from "@components/Input";
import {
  Modal,
  ModalClose,
  ModalContent,
  ModalFooter,
} from "@components/modal/Modal";
import Steps from "@components/Steps";
import { GradientFadedBackground } from "@components/ui/GradientFadedBackground";
import { IconArrowLeft, IconArrowRight } from "@tabler/icons-react";
import { cn } from "@utils/helpers";
import { isEmpty } from "lodash";
import { GlobeIcon, KeyRound, PlusCircle, Repeat } from "lucide-react";
import React, { useMemo, useState } from "react";
import {
  isValidToken,
  UrlChannelConfig,
} from "@/cloud/notifications/channels/urlChannels";
import { NotificationTokenUrlChannel as UrlTarget } from "@/interfaces/NotificationChannel";
import { IntegrationModalHeader } from "@/modules/integrations/IntegrationModalHeader";

type Props = {
  config: UrlChannelConfig;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (target: UrlTarget) => void;
};

export default function NotificationUrlModal({
  config,
  open,
  onOpenChange,
  onSave,
}: Readonly<Props>) {
  return (
    <Modal open={open} onOpenChange={onOpenChange} key={open ? 1 : 0}>
      {open && (
        <UrlModalContent
          config={config}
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
  config: UrlChannelConfig;
  onSave: (target: UrlTarget) => void;
};

function StepList({ steps }: Readonly<{ steps: React.ReactNode[] }>) {
  return (
    <Steps>
      {steps.map((content, i) => (
        <Steps.Step key={i} step={i + 1} line={i < steps.length - 1}>
          <p className={"font-normal"}>{content}</p>
        </Steps.Step>
      ))}
    </Steps>
  );
}

function UrlModalContent({ config, onSave }: Readonly<ModalContentProps>) {
  const [step, setStep] = useState(0);
  const [url, setUrl] = useState("");
  const [token, setToken] = useState("");
  const { Icon } = config;

  const urlError = useMemo(() => {
    if (url === "" || config.urlPattern.test(url.trim())) return "";
    return config.urlError;
  }, [url, config]);

  const tokenError = useMemo(() => {
    if (token === "" || isValidToken(token.trim())) return "";
    return config.token?.error ?? "";
  }, [token, config]);

  const tokenMissing = !!config.token?.required && isEmpty(token);
  const canConnect =
    !isEmpty(url) && urlError === "" && tokenError === "" && !tokenMissing;

  const handleConnect = () => {
    const target: UrlTarget = { url: url.trim() };
    if (config.token && token.trim() !== "") target.token = token.trim();
    onSave(target);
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
        icon={<Icon size={28} />}
        title={`Connect NetBird with ${config.name}`}
        description={config.description}
      />

      {step === 0 && (
        <div className={"px-8 py-3 flex flex-col gap-0 mt-4 mb-3"}>
          <p className={"font-medium flex gap-3 items-center text-base"}>
            <PlusCircle size={18} />
            {config.setupTitle}
          </p>
          <StepList steps={config.setupSteps} />
        </div>
      )}

      {step === 1 && (
        <div className={"px-8 py-3 flex flex-col gap-0 mt-4"}>
          <p className={"font-medium flex gap-3 items-center text-base"}>
            <GlobeIcon size={18} />
            {config.connectTitle}
          </p>
          <StepList steps={config.connectSteps} />

          <div className={"mb-4 flex flex-col gap-3"}>
            <Input
              autoFocus={true}
              type={"text"}
              className={"w-full"}
              customPrefix={<GlobeIcon size={14} />}
              placeholder={config.urlPlaceholder}
              value={url}
              error={urlError}
              onChange={(e) => setUrl(e.target.value)}
              data-testid={`${config.slug}-url-input`}
            />
            {config.token && (
              <Input
                type={"password"}
                className={"w-full"}
                customPrefix={<KeyRound size={14} />}
                placeholder={config.token.placeholder}
                value={token}
                error={tokenError}
                onChange={(e) => setToken(e.target.value)}
                data-testid={`${config.slug}-token-input`}
              />
            )}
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
            data-testid={`${config.slug}-continue`}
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
            data-testid={`${config.slug}-connect`}
          >
            <Repeat size={16} />
            Connect
          </Button>
        )}
      </ModalFooter>
    </ModalContent>
  );
}
