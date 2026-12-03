import Navbar from "@/components/Navbar";
import GuideNav from "@/src/yuktai-docs/components/ui/GuideNav";
import "@/src/yuktai-docs/styles/docs-scoped.css";

// Every YuktAI guide, brought in from the YuktAI docs site (sandeep-miriyala.github.io/yuktai):
// the guides menu ("Menu · current guide", a dropdown at every screen size: no left
// sidebar), a place for release notes, then the guide with its live demo.
// The docs' own CSS is scoped to <div class="ykd"> (scripts/scope-yuktai-docs.mjs).
export default function GuidesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
    <Navbar />
    <div className="ykd ykd-guides">
      <div className="guide-layout">
        <GuideNav />
        <div className="guide-body">
          <div className="banner" id="docs-banner" role="status" hidden />
          {children}
        </div>
      </div>
    </div>
    </>
  );
}
