type ArrowIconProps = {
  direction?: "up-right" | "down-right";
  className?: string;
};

export function ArrowIcon({
  direction = "up-right",
  className,
}: ArrowIconProps) {
  const downRight = direction === "down-right";

  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 16 16"
      fill="none"
      focusable="false"
    >
      {downRight ? (
        <path d="m3.5 3.5 9 9m0-8v8h-8" />
      ) : (
        <path d="m3.5 12.5 9-9m-8 0h8v8" />
      )}
    </svg>
  );
}
