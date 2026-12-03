// Every YuktAI guide (from the YuktAI docs site, now part of this site under
// /yuktai/*), as cards. Used on /yuktai and on the home page.
import Link from "next/link";
import { ArrowRightIcon } from "@yuktishaalaa/yuktai/icons";
import { GUIDES } from "@/src/yuktai-docs/data/site";
import { GuideIcon } from "@/src/yuktai-docs/components/ui/Icon";

export default function GuidesGrid({ limit }: { limit?: number }) {
  const list = limit ? GUIDES.slice(0, limit) : GUIDES;
  return (
    <ul className="yk-guides">
      {list.map((g) => (
        <li key={g.href}>
          <Link href={g.href} className="yk-guide">
            <span className="yk-guide__icon"><GuideIcon name={g.icon} size={22} /></span>
            <span className="yk-guide__title">{g.title}</span>
            <span className="yk-guide__text">{g.text}</span>
            <span className="yk-guide__go">Open guide <ArrowRightIcon size={16} aria-hidden="true" /></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
