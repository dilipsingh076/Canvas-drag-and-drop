/**
 * ValidationPanel - Displays funnel validation results
 * 
 * Shows validation issues according to PDF requirements.
 * Uses PDF terminology: "Funnel", "Node"
 */

import type { FunnelValidation } from "@/domain/types";

interface ValidationPanelProps {
  validation: FunnelValidation;
  nodeCount: number;
}

export function ValidationPanel({
  validation,
  nodeCount,
}: ValidationPanelProps) {
  const issueCount =
    validation.orphanNodeIds.length +
    validation.thankyouWithOutgoing.length +
    validation.invalidSalesNodes.length;

  return (
    <aside className="w-80 shrink-0 border-l border-gray-200 bg-white p-5">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900">Validation</h2>
        {nodeCount > 0 && (
          <div className="mt-1 text-xs text-gray-600">
            {issueCount === 0
              ? "All checks passed"
              : `${issueCount} issue${issueCount === 1 ? "" : "s"} found`}
          </div>
        )}
      </div>

      {nodeCount === 0 ? (
        <div className="rounded-xl border border-gray-300 bg-gray-50 p-4 text-sm text-gray-600">
          Add nodes to see validation results.
        </div>
      ) : validation.isValid ? (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-50 p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xl">✅</span>
            <div className="text-sm font-semibold text-emerald-700">
              Funnel is Valid
            </div>
          </div>
          <div className="text-xs text-emerald-600">
            Your funnel is properly configured and ready to use.
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {validation.invalidSalesNodes.length > 0 && (
            <div className="rounded-xl border border-red-500/30 bg-red-50 p-4">
              <div className="text-sm font-medium text-red-700 mb-1">
                ❌ Invalid Sales Page
                {validation.invalidSalesNodes.length > 1 ? "s" : ""}
              </div>
              <div className="text-xs text-red-600">
                Sales pages must have exactly one outgoing edge to an Order
                page.
              </div>
            </div>
          )}

          {validation.thankyouWithOutgoing.length > 0 && (
            <div className="rounded-xl border border-red-500/30 bg-red-50 p-4">
              <div className="text-sm font-medium text-red-700 mb-1">
                ❌ Thank You with Outgoing Edges
              </div>
              <div className="text-xs text-red-600">
                Thank You pages are terminal and cannot have outgoing edges.
              </div>
            </div>
          )}

          {validation.orphanNodeIds.length > 0 && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-50 p-4">
              <div className="text-sm font-medium text-amber-700 mb-1">
                ⚠️ Orphan Node{validation.orphanNodeIds.length > 1 ? "s" : ""}
              </div>
              <div className="text-xs text-amber-600">
                {validation.orphanNodeIds.length} node
                {validation.orphanNodeIds.length === 1 ? "" : "s"} with no
                connections. Connect them to other nodes or remove them.
              </div>
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
