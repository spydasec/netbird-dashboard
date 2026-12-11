import { iconProperties, IconProps } from "@/assets/icons/IconProperties";

export default function RocketChatIcon(props: Readonly<IconProps>) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      {...iconProperties(props)}
    >
      <rect x="1" y="1" width="22" height="22" rx="5" fill="#F5455C" />
      <path
        fill="#FFFFFF"
        d="M8 6h5a3.5 3.5 0 0 1 1.2 6.8L17 18h-2.7l-2.5-4.9H10.3V18H8zm2.3 2v3.1H13a1.55 1.55 0 0 0 0-3.1z"
      />
    </svg>
  );
}
