import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { EmptyState, buttonPrimary } from "@/components/Card";

export default function NotFound() {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900">
      <EmptyState icon={FileQuestion} title="Not found" text="This license does not exist or was deleted." action={<Link href="/licenses" className={buttonPrimary}>Back to licenses</Link>} />
    </div>
  );
}
