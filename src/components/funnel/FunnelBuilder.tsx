/**
 * FunnelBuilder - Main funnel builder component
 * 
 * Orchestrates the canvas view, palette, and validation panel.
 * Uses PDF terminology: "Funnel", "Palette", "Canvas"
 */

import { Palette } from "./Palette";
import { CanvasView } from "./CanvasView";
import { ValidationPanel } from "./ValidationPanel";
import { useFunnelBuilder } from "@/hooks/useFunnelBuilder";

export function FunnelBuilder() {
  const builder = useFunnelBuilder();

  return (
    <div className="flex h-screen w-full bg-gray-50 text-gray-900 overflow-hidden">
      {/* Left Sidebar - Palette */}
      <Palette />

      {/* Main Content - Canvas */}
      <main className="flex-1 flex flex-col min-w-0">
        <div className="border-b border-gray-200 bg-white px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                Funnel Builder Demo
              </h1>
              <p className="mt-1 text-sm text-gray-600">
                Drag nodes from palette to canvas • Connect with handles
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={builder.exportFunnel}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow-sm transition-colors"
              >
                Export JSON
              </button>
              <label className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg shadow-sm transition-colors cursor-pointer">
                Import JSON
                <input
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    builder.importFunnel(file);
                    e.target.value = "";
                  }}
                />
              </label>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-hidden">
          <CanvasView builder={builder} />
        </div>
      </main>

      {/* Right Sidebar - Validation */}
      <ValidationPanel
        validation={builder.validation}
        nodeCount={builder.funnel.nodes.length}
      />
    </div>
  );
}
