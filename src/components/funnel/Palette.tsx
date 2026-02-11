/**
 * Palette - Component for selecting and adding nodes
 *
 * Displays available node templates that users can drag to canvas.
 * Uses PDF terminology: "Palette", "Node"
 */

import type { NodeType } from "@/domain/types";
import { nodeTemplates } from "@/config/nodeConfig";

export function Palette() {
  const onDragStart = (event: React.DragEvent, nodeType: NodeType) => {
    event.dataTransfer.setData("application/reactflow", nodeType);
    event.dataTransfer.effectAllowed = "move";
  };

  return (
    <aside className="w-72 shrink-0 border-r border-gray-200 bg-white p-5">
      <div className=" p-3 mb-6 bg-amber-50 border border-amber-200 rounded-xl">
        <div className="text-xs font-semibold text-amber-900 mb-2">Notes</div>
        <ul className="text-xs text-amber-800 space-y-1 list-disc list-inside">
          <li>Drag nodes to canvas</li>
          <li>Connect with handles</li>
          <li>Delete with Delete key</li>
        </ul>
      </div>

      <div className="space-y-3">
        {nodeTemplates.map((template) => (
          <div
            key={template.type}
            draggable
            onDragStart={(e) => onDragStart(e, template.type)}
            role="button"
            tabIndex={0}
            aria-label={`Drag ${template.label}`}
            className="group cursor-grab rounded-xl border-2 border-gray-200 bg-white p-4 shadow-sm transition-all hover:border-blue-300 hover:bg-blue-50 active:cursor-grabbing"
          >
            <div className="flex items-start gap-3">
              <span className="text-2xl shrink-0 group-hover:scale-110 transition-transform">
                {template.icon}
              </span>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-gray-900 text-sm">
                  {template.label}
                </div>
                <div className="mt-1 text-xs text-gray-600">
                  {template.description}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}
