"use client";
// "Chat | Classic | Voice" in the menu: how the home page opens. From another
// page it goes to the home page in that style.
import { usePathname, useRouter } from "next/navigation";
import { useUiText } from "@yuktishaalaa/yuktai/experience";
import { ChatIcon, GridIcon, MicIcon } from "@yuktishaalaa/yuktai/icons";
import { useHomeMode, type HomeMode } from "@/lib/home/mode";
import { SITE_TEXT } from "@/lib/home/uiText";

const OPTIONS: { id: HomeMode; Icon: typeof ChatIcon }[] = [
  { id: "chat", Icon: ChatIcon },
  { id: "classic", Icon: GridIcon },
  { id: "voice", Icon: MicIcon },
];

export default function ModeToggle({ compact = false }: { compact?: boolean }) {
  const { mode, setMode } = useHomeMode();
  const { t, lang } = useUiText(SITE_TEXT);
  const path = usePathname();
  const router = useRouter();
  const home = path === "/";
  const pick = (id: HomeMode) => {
    setMode(id);
    if (!home) router.push("/");
    else window.scrollTo({ top: 0 });
  };
  return (
    <div className={`at-mode${compact ? " is-compact" : ""}`} role="group" aria-label={t("homeStyle")} lang={lang}>
      {OPTIONS.map(({ id, Icon }) => (
        <button
          key={id}
          type="button"
          aria-pressed={home && mode === id}
          onClick={() => pick(id)}
          aria-label={compact ? t(id) : undefined}
          title={compact ? t(id) : undefined}
        >
          <Icon size={16} aria-hidden="true" />
          {!compact && <span>{t(id)}</span>}
        </button>
      ))}
    </div>
  );
}
