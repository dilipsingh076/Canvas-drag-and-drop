/**
 * CanvasView - ReactFlow canvas for funnel visualization
 * 
 * Provides infinite canvas with pan, zoom, grid background, and minimap.
 * Uses PDF terminology: "Canvas", "Node", "Edge"
 */

import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  ConnectionLineType,
} from "reactflow";
import "reactflow/dist/style.css";
import { FunnelNode } from "./FunnelNode";
import { minimapColors } from "@/config/nodeConfig";
import type { NodeType } from "@/domain/types";
import type { useFunnelBuilder } from "@/hooks/useFunnelBuilder";

type FunnelBuilder = ReturnType<typeof useFunnelBuilder>;

const nodeTypes = { funnelNode: FunnelNode };

interface CanvasViewProps {
  builder: FunnelBuilder;
}

export function CanvasView({ builder }: CanvasViewProps) {
  const {
    wrapperRef,
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    onDragOver,
    onDrop,
    setReactFlowInstance,
  } = builder;

  if (nodes.length === 0) {
    return (
      <div
        ref={wrapperRef}
        className="h-full w-full"
        onDrop={onDrop}
        onDragOver={onDragOver}
      >
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <div className="text-6xl mb-4">🎨</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Start Building Your Funnel
            </h3>
            <p className="text-gray-600">
              Drag nodes from the palette to the canvas
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="h-full w-full"
      ref={wrapperRef}
      onDrop={onDrop}
      onDragOver={onDragOver}
      style={{ position: 'relative' }}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onInit={setReactFlowInstance}
        onDrop={onDrop}
        onDragOver={onDragOver}
        nodeTypes={nodeTypes}
        fitView
        connectionLineType={ConnectionLineType.SmoothStep}
        style={{ width: "100%", height: "100%" }}
        attributionPosition="bottom-left"
        deleteKeyCode={['Backspace', 'Delete']}
      >
        <Background gap={20} size={1} color="#e5e7eb" />
        <Controls className="bg-white border border-gray-300 rounded-lg shadow-sm" />
        <MiniMap
          className="bg-white border border-gray-300 rounded-lg shadow-sm"
          nodeColor={(node) => {
            const type = (node.data as { type?: NodeType })?.type;
            return type ? minimapColors[type] : "#9ca3af";
          }}
        />
      </ReactFlow>
    </div>
  );
}
