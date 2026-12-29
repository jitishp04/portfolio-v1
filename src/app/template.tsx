import { Closing } from "@/components/closing";
import { Motion } from "@/components/motion";
import { PageLens } from "@/components/page-lens";

/** Wraps every page, and unlike the layout starts afresh with each one. */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <PageLens>
      <main id="main" className="flex-1">
        {children}
      </main>
      <Closing />
      <Motion />
    </PageLens>
  );
}
