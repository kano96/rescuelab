import Link from "next/link";
import { Activity } from "lucide-react";

export function Brand({ ridge = false }: { ridge?: boolean }) {
  return (
    <Link href="/" className="brand" aria-label="RescueLab home">
      <span className="logo" aria-hidden="true">
        <Activity size={ridge ? 29 : 24} strokeWidth={ridge ? 2.6 : 2} />
      </span>
      Rescue<span>Lab</span>
    </Link>
  );
}
