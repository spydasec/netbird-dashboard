import { iconProperties, IconProps } from "@/assets/icons/IconProperties";

export default function GoogleChatIcon(props: Readonly<IconProps>) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      {...iconProperties(props)}
    >
      <path
        fill="#00AC47"
        d="M4 2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"
      />
      <rect x="6.5" y="7" width="11" height="2" rx="1" fill="#FFFFFF" />
      <rect x="6.5" y="11" width="7" height="2" rx="1" fill="#FFFFFF" />
    </svg>
  );
}
