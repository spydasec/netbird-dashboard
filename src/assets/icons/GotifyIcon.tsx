import { iconProperties, IconProps } from "@/assets/icons/IconProperties";

export default function GotifyIcon(props: Readonly<IconProps>) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      {...iconProperties(props)}
    >
      <circle cx="12" cy="12" r="11" fill="#72CAEE" />
      <path
        fill="#FFFFFF"
        d="M12 5.5a4.5 4.5 0 0 0-4.5 4.5v3.2L6 15.5h12l-1.5-2.3V10A4.5 4.5 0 0 0 12 5.5zM10 17a2 2 0 0 0 4 0z"
      />
    </svg>
  );
}
