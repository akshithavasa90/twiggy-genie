import { CheckCircle2, CircleAlert, Loader2, Wrench } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import type { ToolActivity } from "@/lib/assistant/types";

const statusIcon = {
  running: <Loader2 className="size-4 animate-spin text-primary" aria-hidden="true" />,
  done: <CheckCircle2 className="size-4 text-chart-3" aria-hidden="true" />,
  error: <CircleAlert className="size-4 text-destructive" aria-hidden="true" />,
};

/** Renders tool calls reported by the assistant backend. It never generates activity itself. */
export function ToolActivityPanel({ activity }: { activity: ToolActivity[] }) {
  return (
    <section aria-label="Tool activity" className="rounded-2xl border border-border bg-card p-4 shadow-soft">
      <h2 className="mb-3 text-base font-semibold text-foreground">Tool activity</h2>
      {activity.length === 0 ? (
        <EmptyState
          compact
          icon={Wrench}
          title="No tool activity"
          description="Steps the assistant takes will be listed here once it is connected."
        />
      ) : (
        <ol className="space-y-2">
          {activity.map((item) => (
            <li key={item.id} className="flex items-start gap-2 rounded-xl bg-muted px-3 py-2">
              <span className="mt-0.5 shrink-0">{statusIcon[item.status]}</span>
              <div className="min-w-0">
                <p className="truncate font-mono text-xs font-semibold text-foreground">{item.tool}</p>
                {item.summary && <p className="text-xs text-muted-foreground">{item.summary}</p>}
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
