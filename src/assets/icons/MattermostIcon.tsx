import { iconProperties, IconProps } from "@/assets/icons/IconProperties";

export default function MattermostIcon(props: Readonly<IconProps>) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      {...iconProperties(props)}
    >
      <circle cx="12" cy="12" r="11" fill="#1E325C" />
      <path
        fill="#FFFFFF"
        d="M6.5 17V7h2.2l3.3 5 3.3-5h2.2v10h-2.3v-6.2L12 15.4l-3.2-4.6V17z"
      />
    </svg>
  );
}
