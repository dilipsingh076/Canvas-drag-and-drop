import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  addEdge,
  MarkerType,
  useEdgesState,
  useNodesState,
  type Connection,
  type Edge,
  type Node,
  type ReactFlowInstance,
} from "reactflow";
import type {
  Funnel,
  FunnelValidation,
  FunnelNode,
  FunnelEdge,
  SequenceCounters,
  NodeType,
} from "@/domain/types";
import { FunnelService } from "@/services/FunnelService";
import { ValidationService } from "@/services/ValidationService";
import { PersistenceService } from "@/services/PersistenceService";

const createEmptyFunnel = (): Funnel => ({
  id: `funnel-${Date.now()}`,
  name: "New Funnel",
  nodes: [],
  edges: [],
  createdAt: Date.now(),
  updatedAt: Date.now(),
});

export function useFunnelBuilder() {
  const [funnel, setFunnel] = useState<Funnel>(createEmptyFunnel);
  const [sequenceCounters, setSequenceCounters] = useState<SequenceCounters>({
    upsell: 0,
    downsell: 0,
  });
  const [hydrated, setHydrated] = useState(false);
  const [reactFlowInstance, setReactFlowInstance] =
    useState<ReactFlowInstance | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  // Convert domain nodes/edges to ReactFlow format
  const reactFlowNodes = useMemo<Node[]>(() => {
    return funnel.nodes.map((node) => ({
      id: node.id,
      type: "funnelNode",
      position: { x: 0, y: 0 }, // Will be managed by ReactFlow
      data: node,
    }));
  }, [funnel.nodes]);

  const reactFlowEdges = useMemo<Edge[]>(() => {
    return funnel.edges.map((edge) => ({
      id: edge.id,
      source: edge.sourceNodeId,
      target: edge.targetNodeId,
      markerEnd: { type: MarkerType.ArrowClosed, color: "#6366f1" },
      style: { strokeWidth: 2, stroke: "#6366f1" },
    }));
  }, [funnel.edges]);

  const [nodes, setNodes, onNodesChange] = useNodesState(reactFlowNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(reactFlowEdges);

  // Sync ReactFlow nodes back to domain
  useEffect(() => {
    const domainNodes: FunnelNode[] = nodes.map((node) => {
      const existing = funnel.nodes.find((n) => n.id === node.id);
      return existing || (node.data as FunnelNode);
    });
    setFunnel((prev) => ({
      ...prev,
      nodes: domainNodes,
      updatedAt: Date.now(),
    }));
  }, [nodes]);

  // Sync ReactFlow edges back to domain
  useEffect(() => {
    const domainEdges: FunnelEdge[] = edges.map((edge) => ({
      id: edge.id,
      sourceNodeId: edge.source,
      targetNodeId: edge.target,
      createdAt: Date.now(),
    }));
    setFunnel((prev) => ({
      ...prev,
      edges: domainEdges,
      updatedAt: Date.now(),
    }));
  }, [edges]);

  // Load from localStorage on mount
  useEffect(() => {
    const loaded = PersistenceService.loadFunnel();
    if (loaded) {
      setFunnel((prev) => ({
        ...prev,
        nodes: loaded.nodes,
        edges: loaded.edges,
      }));
      setSequenceCounters(loaded.sequenceCounters);
      // Update ReactFlow state
      setNodes(
        loaded.nodes.map((node) => ({
          id: node.id,
          type: "funnelNode",
          position: { x: Math.random() * 400, y: Math.random() * 400 },
          data: node,
        })),
      );
      setEdges(
        loaded.edges.map((edge) => ({
          id: edge.id,
          source: edge.sourceNodeId,
          target: edge.targetNodeId,
          markerEnd: { type: MarkerType.ArrowClosed, color: "#6366f1" },
          style: { strokeWidth: 2, stroke: "#6366f1" },
        })),
      );
    }
    setHydrated(true);
  }, [setNodes, setEdges]);

  // Auto-save to localStorage when funnel changes
  useEffect(() => {
    if (!hydrated) {
      return;
    }
    PersistenceService.saveFunnel(funnel, sequenceCounters);
  }, [funnel, sequenceCounters, hydrated]);

  // Compute validation
  const validation = useMemo<FunnelValidation>(
    () => ValidationService.validateFunnel(funnel),
    [funnel],
  );

  // Add a new node (from palette drag)
  const addNode = useCallback(
    (type: NodeType, position?: { x: number; y: number }) => {
      const newNode = FunnelService.createNode(
        type,
        undefined,
        sequenceCounters,
        funnel.nodes,
      );

      // Update sequence counters if needed
      if (type === "upsell" || type === "downsell") {
        const prefix = type === "upsell" ? "Upsell" : "Downsell";
        const regex = new RegExp(`^${prefix}\\s+(\\d+)\\s*$`, "i");
        let maxNum = 0;
        for (const node of funnel.nodes) {
          if (node.type === type) {
            const match = node.title.match(regex);
            if (match) {
              const num = Number.parseInt(match[1] || "0", 10);
              if (Number.isFinite(num) && num > maxNum) {
                maxNum = num;
              }
            }
          }
        }
        setSequenceCounters((prev) => ({
          ...prev,
          [type]: Math.max(prev[type], maxNum + 1),
        }));
      }

      const reactFlowNode: Node = {
        id: newNode.id,
        type: "funnelNode",
        position: position || {
          x: Math.random() * 400,
          y: Math.random() * 400,
        },
        data: newNode,
      };

      setNodes((prev) => [...prev, reactFlowNode]);
    },
    [funnel, sequenceCounters, setNodes],
  );

  // Remove a node
  const removeNode = useCallback(
    (nodeId: string) => {
      setFunnel((prev) => {
        const result = FunnelService.removeNode(prev, nodeId);
        return {
          ...prev,
          ...result,
          updatedAt: Date.now(),
        };
      });
      setNodes((prev) => prev.filter((n) => n.id !== nodeId));
    },
    [setNodes],
  );

  // Update node title
  const updateNodeTitle = useCallback(
    (nodeId: string, newTitle: string) => {
      setFunnel((prev) => ({
        ...prev,
        nodes: prev.nodes.map((n) =>
          n.id === nodeId ? FunnelService.updateNodeTitle(n, newTitle) : n,
        ),
        updatedAt: Date.now(),
      }));
      setNodes((prev) =>
        prev.map((n) =>
          n.id === nodeId
            ? { ...n, data: { ...(n.data as FunnelNode), title: newTitle } }
            : n,
        ),
      );
    },
    [setNodes],
  );

  // Handle connection creation
  const onConnect = useCallback(
    (params: Connection) => {
      if (!params.source || !params.target) {
        return;
      }

      // Validate: can't create edge from thankyou
      const sourceNode = funnel.nodes.find((n) => n.id === params.source);
      if (sourceNode?.type === "thankyou") {
        return;
      }

      // Check if edge already exists
      if (FunnelService.hasEdge(funnel.edges, params.source, params.target)) {
        return;
      }

      setEdges((prev) =>
        addEdge(
          {
            ...params,
            markerEnd: { type: MarkerType.ArrowClosed, color: "#6366f1" },
            style: { strokeWidth: 2, stroke: "#6366f1" },
          },
          prev,
        ),
      );
    },
    [funnel, setEdges],
  );

  // Handle drag over (for palette drag)
  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    event.dataTransfer.dropEffect = "move";
  }, []);

  // Handle drop (for palette drag)
  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      event.stopPropagation();

      if (!wrapperRef.current) {
        return;
      }

      const type = event.dataTransfer.getData(
        "application/reactflow",
      ) as NodeType;
      if (!type) {
        return;
      }

      const bounds = wrapperRef.current.getBoundingClientRect();
      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;

      // If ReactFlow instance is available, use it to project coordinates
      // Otherwise, use raw coordinates (will be adjusted when ReactFlow initializes)
      let position: { x: number; y: number };
      if (reactFlowInstance) {
        position = reactFlowInstance.project({ x, y });
      } else {
        // Fallback: use raw coordinates (ReactFlow will handle positioning)
        position = { x, y };
      }

      addNode(type, position);
    },
    [reactFlowInstance, addNode],
  );

  // Export funnel
  const exportFunnel = useCallback(() => {
    if (funnel.nodes.length === 0) {
      alert("No funnel data to export. Please add some nodes first.");
      return;
    }
    PersistenceService.exportFunnel(funnel, sequenceCounters);
  }, [funnel, sequenceCounters]);

  // Import funnel
  const importFunnel = useCallback(
    async (file: File | null) => {
      if (!file) {
        return;
      }

      const imported = await PersistenceService.importFunnel(file);
      if (imported) {
        setFunnel((prev) => ({
          ...prev,
          nodes: imported.nodes,
          edges: imported.edges,
          updatedAt: Date.now(),
        }));
        setSequenceCounters(imported.sequenceCounters);
        setNodes(
          imported.nodes.map((node) => ({
            id: node.id,
            type: "funnelNode",
            position: { x: Math.random() * 400, y: Math.random() * 400 },
            data: node,
          })),
        );
        setEdges(
          imported.edges.map((edge) => ({
            id: edge.id,
            source: edge.sourceNodeId,
            target: edge.targetNodeId,
            markerEnd: { type: MarkerType.ArrowClosed, color: "#6366f1" },
            style: { strokeWidth: 2, stroke: "#6366f1" },
          })),
        );
        alert(
          `Successfully imported funnel with ${imported.nodes.length} nodes and ${imported.edges.length} edges.`,
        );
      }
    },
    [setNodes, setEdges],
  );

  return {
    wrapperRef,
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    onDragOver,
    onDrop,
    setReactFlowInstance,
    validation,
    funnel,
    exportFunnel,
    importFunnel,
    updateNodeTitle,
    removeNode,
  };
}
