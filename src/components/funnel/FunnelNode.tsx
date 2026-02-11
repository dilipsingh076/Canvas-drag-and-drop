/**
 * FunnelNode - Individual node display component for ReactFlow
 *
 * Shows node information with icon, title, and primary button label.
 * Includes connection handles for creating edges.
 */

import { Handle, Position } from "reactflow";
import type { NodeProps } from "reactflow";
import type { FunnelNode as FunnelNodeType } from "@/domain/types";
import {
  nodeBgClasses,
  nodeTextClasses,
  nodeButtonClasses,
  nodeTemplates,
} from "@/config/nodeConfig";

export function FunnelNode({ data }: NodeProps<FunnelNodeType>) {
  const template = nodeTemplates.find((t) => t.type === data.type);
  const bgClass = nodeBgClasses[data.type];
  const textClass = nodeTextClasses[data.type];
  const buttonClass = nodeButtonClasses[data.type];

  return (
    <div
      role="group"
      aria-label={`${data.title} node`}
      className={`bg-white rounded-lg shadow-md border-2 p-4 w-48 transition-all ${bgClass}`}
    >
      <div className="flex items-start gap-3 mb-3">
        <div
          className="w-10 h-10 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-xl shrink-0"
          aria-hidden="true"
        >
          {template?.icon || "📄"}
        </div>
        <div className="flex-1 min-w-0">
          <div className={`text-sm font-semibold truncate ${textClass}`}>
            {data.title}
          </div>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-gray-200">
        <button
          className={`w-full px-3 py-2 ${buttonClass} text-white text-xs font-medium rounded-md transition-colors shadow-sm hover:shadow focus:outline-none focus:ring-2 focus:ring-offset-1`}
          aria-label={`${template?.primaryButtonLabel || "Continue"} button for ${data.title}`}
          tabIndex={-1}
          disabled
        >
          {template?.primaryButtonLabel || "Continue"}
        </button>
      </div>

      <Handle
        type="target"
        position={Position.Left}
        id="target"
        className="w-3! h-3! bg-indigo-500! border-2! border-white! shadow-sm!"
        aria-label={`Connection point for ${data.title}`}
      />
      {data.type !== "thankyou" && (
        <Handle
          type="source"
          position={Position.Right}
          id="source"
          className="w-3! h-3! bg-indigo-500! border-2! border-white! shadow-sm!"
          aria-label={`Connection point from ${data.title}`}
        />
      )}
    </div>
  );
}
