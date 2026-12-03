import Navbar from "@/components/Navbar";
import "@/src/yuktai-docs/styles/docs-scoped.css";

// Shubhalekha maker from the YuktAI docs site, with its own CSS scoped to .ykd
export default function ShubhalekhaLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <div className="ykd ykd-guides">{children}</div>
    </>
  );
}
