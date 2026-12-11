import { iconProperties, IconProps } from "@/assets/icons/IconProperties";

export default function NtfyIcon(props: Readonly<IconProps>) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      {...iconProperties(props)}
    >
      <rect x="1" y="3" width="22" height="18" rx="4" fill="#338574" />
      <path
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6 9l3 3-3 3M12 15h6"
      />
    </svg>
  );
}
