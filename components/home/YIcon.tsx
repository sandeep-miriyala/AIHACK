// Any yuktai icon by name (@yuktishaalaa/yuktai/icons ICON_PATHS), as inline SVG.
// Server-safe: no hooks, no browser globals.
import { ICON_PATHS, type IconName } from "@yuktishaalaa/yuktai/icons";

export default function YIcon({ name, size = 22, className, label }: { name: IconName; size?: number; className?: string; label?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      dangerouslySetInnerHTML={{ __html: ICON_PATHS[name] }}
    />
  );
}
