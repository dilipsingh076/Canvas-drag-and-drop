/**
 * FunnelService - Core business logic for funnel management
 * 
 * Handles node creation, edges, sequencing, and funnel operations.
 * Uses PDF terminology: "Funnel", "Node", "Edge"
 */

import type {
  Funnel,
  FunnelNode,
  FunnelEdge,
  NodeType,
  SequenceCounters,
} from "@/domain/types";
import { defaultNodeTitles } from "@/config/nodeConfig";

export class FunnelService {
  /**
   * Creates a new node with auto-generated ID and timestamps
   */
  static createNode(
    type: NodeType,
    title?: string,
    sequenceCounters?: SequenceCounters,
    existingNodes: FunnelNode[] = [],
  ): FunnelNode {
    const now = Date.now();
    const finalTitle =
      title || this.generateNodeTitle(type, sequenceCounters, existingNodes);

    return {
      id: `${type}-${now}-${Math.random().toString(36).substring(2, 9)}`,
      type,
      title: finalTitle,
      createdAt: now,
      updatedAt: now,
    };
  }

  /**
   * Generates an appropriate title for a node based on type and sequence
   */
  private static generateNodeTitle(
    type: NodeType,
    sequenceCounters?: SequenceCounters,
    existingNodes: FunnelNode[] = [],
  ): string {
    if (type === "upsell" || type === "downsell") {
      const counter = sequenceCounters?.[type] ?? 0;
      const existing = existingNodes.filter((n) => n.type === type);
      const maxNum = this.extractMaxSequenceNumber(existing, type);
      const nextNum = Math.max(maxNum + 1, counter);
      return `${type === "upsell" ? "Upsell" : "Downsell"} ${nextNum}`;
    }
    return defaultNodeTitles[type];
  }

  /**
   * Extracts the maximum sequence number from existing nodes
   */
  private static extractMaxSequenceNumber(
    nodes: FunnelNode[],
    type: "upsell" | "downsell",
  ): number {
    const prefix = type === "upsell" ? "Upsell" : "Downsell";
    const regex = new RegExp(`^${prefix}\\s+(\\d+)\\s*$`, "i");
    let max = 0;

    for (const node of nodes) {
      const match = node.title.match(regex);
      if (match) {
        const num = Number.parseInt(match[1] || "0", 10);
        if (Number.isFinite(num) && num > max) {
          max = num;
        }
      }
    }

    return max;
  }

  /**
   * Creates an edge between two nodes
   */
  static createEdge(sourceNodeId: string, targetNodeId: string): FunnelEdge {
    return {
      id: `edge-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      sourceNodeId,
      targetNodeId,
      createdAt: Date.now(),
    };
  }

  /**
   * Updates a node's title
   */
  static updateNodeTitle(node: FunnelNode, newTitle: string): FunnelNode {
    return {
      ...node,
      title: newTitle,
      updatedAt: Date.now(),
    };
  }

  /**
   * Removes a node and all associated edges
   */
  static removeNode(
    funnel: Funnel,
    nodeId: string,
  ): { nodes: FunnelNode[]; edges: FunnelEdge[] } {
    const nodes = funnel.nodes.filter((n) => n.id !== nodeId);
    const edges = funnel.edges.filter(
      (e) => e.sourceNodeId !== nodeId && e.targetNodeId !== nodeId,
    );
    return { nodes, edges };
  }

  /**
   * Removes an edge
   */
  static removeEdge(edges: FunnelEdge[], edgeId: string): FunnelEdge[] {
    return edges.filter((e) => e.id !== edgeId);
  }

  /**
   * Gets all nodes that come after a given node
   */
  static getNextNodes(
    nodeId: string,
    edges: FunnelEdge[],
    nodes: FunnelNode[],
  ): FunnelNode[] {
    const nextNodeIds = edges
      .filter((e) => e.sourceNodeId === nodeId)
      .map((e) => e.targetNodeId);
    return nodes.filter((n) => nextNodeIds.includes(n.id));
  }

  /**
   * Gets all nodes that come before a given node
   */
  static getPreviousNodes(
    nodeId: string,
    edges: FunnelEdge[],
    nodes: FunnelNode[],
  ): FunnelNode[] {
    const prevNodeIds = edges
      .filter((e) => e.targetNodeId === nodeId)
      .map((e) => e.sourceNodeId);
    return nodes.filter((n) => prevNodeIds.includes(n.id));
  }

  /**
   * Checks if an edge already exists
   */
  static hasEdge(
    edges: FunnelEdge[],
    sourceNodeId: string,
    targetNodeId: string,
  ): boolean {
    return edges.some(
      (e) => e.sourceNodeId === sourceNodeId && e.targetNodeId === targetNodeId,
    );
  }

  /**
   * Gets the starting node (sales page) if it exists
   */
  static getStartNode(nodes: FunnelNode[]): FunnelNode | undefined {
    return nodes.find((n) => n.type === "sales");
  }

  /**
   * Gets all terminal nodes (thank you pages)
   */
  static getTerminalNodes(nodes: FunnelNode[]): FunnelNode[] {
    return nodes.filter((n) => n.type === "thankyou");
  }
}
