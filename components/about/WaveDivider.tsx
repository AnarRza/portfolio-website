
type Props = {
  from?: "dark" | "light";
  to?: "dark" | "light";
  flip?: boolean;
  /** When set, overrides the wrapper background (e.g. marketing hero using CSS variables). */
  backgroundClassName?: string;
  /** When set, overrides the SVG fill (usually the section below the wave). */
  waveFillClassName?: string;
};

const COLORS = {
  dark: "fill-gray-900",
  light: "fill-gray-50 dark:fill-gray-900/50",
  white: "fill-white dark:fill-gray-950",
};

export default function WaveDivider({
  from = "dark",
  to = "light",
  flip,
  backgroundClassName,
  waveFillClassName,
}: Props) {
  const bgColor =
    backgroundClassName ??
    (from === "dark" ? "bg-gray-900" : "bg-gray-50 dark:bg-gray-900/50");
  const waveColor =
    waveFillClassName ??
    (to === "dark" ? COLORS.dark : to === "light" ? COLORS.light : COLORS.white);

  return (
    <div className={`${bgColor} ${flip ? "rotate-180" : ""}`}>
      <svg
        viewBox="0 0 1440 60"
        xmlns="http://www.w3.org/2000/svg"
        className={`block w-full ${waveColor}`}
        preserveAspectRatio="none"
      >
        <path d="M0,40 C360,80 720,0 1080,40 C1260,60 1380,30 1440,40 L1440,60 L0,60 Z" />
      </svg>
    </div>
  );
}
