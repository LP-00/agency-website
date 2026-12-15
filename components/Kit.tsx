import Image from "next/image";
import { asset } from "@/lib/assets";

export function Kit({
  name,
  small = false,
  className = "",
}: {
  name: string;
  small?: boolean;
  className?: string;
}) {
  const size = small ? 96 : 540;
  return (
    <Image
      alt=""
      className={className}
      src={asset("/kit/" + name + (small ? "-small" : "") + ".webp")}
      width={size}
      height={size}
      unoptimized
    />
  );
}

export function Doodles() {
  return (
    <svg
      className="doodles"
      aria-hidden="true"
      viewBox="0 0 320 245"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth="3.5"
    >
      <path d="M37 99q-5-13-17-19m15 36-22-3m37-27-3-15M270 183l10 14m-1-26 21 5" />
      <path
        stroke="white"
        strokeWidth="2"
        d="M275 41q0 26 21 26-21 0-21 26 0-26-21-26 21 0 21-26ZM50 167q0 18 15 18-15 0-15 18 0-18-15-18 15 0 15-18Z"
        fill="white"
      />
      <path d="M297 35v11m-5.5-5.5h11M16 155v9m-4.5-4.5h9" strokeWidth="3" />
    </svg>
  );
}
