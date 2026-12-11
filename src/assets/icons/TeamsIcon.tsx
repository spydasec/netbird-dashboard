import { iconProperties, IconProps } from "@/assets/icons/IconProperties";

export default function TeamsIcon(props: Readonly<IconProps>) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      {...iconProperties(props)}
    >
      <circle cx="19.5" cy="6.5" r="2.5" fill="#7B83EB" />
      <rect x="15" y="10" width="9" height="9" rx="2.5" fill="#7B83EB" />
      <rect x="0" y="4" width="16" height="16" rx="3" fill="#5059C9" />
      <path fill="#FFFFFF" d="M4 8h8v2.2H9.2V16H6.8v-5.8H4z" />
    </svg>
  );
}
