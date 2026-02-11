/**
 * ValidationService - Funnel structure validation
 * 
 * Validates funnel structure according to PDF requirements:
 * - Sales pages must connect to Order pages (one outgoing edge)
 * - Thank You pages cannot have outgoing edges
 * - No orphan nodes (except sales page)
 */

import type {
  Funnel,
  FunnelValidation,
  FunnelNode,
  FunnelEdge,
} from "@/domain/types";

export class ValidationService {
  /**
   * Validates the entire funnel structure
   */
  static validateFunnel(funnel: Funnel): FunnelValidation {
    const { nodes, edges } = funnel;

    const incomingCount = this.countIncomingEdges(nodes, edges);
    const outgoingCount = this.countOutgoingEdges(nodes, edges);

    const orphanNodeIds = this.findOrphanNodes(
      nodes,
      incomingCount,
      outgoingCount,
    );

    const thankyouWithOutgoing = this.findThankYouWithOutgoing(
      nodes,
      outgoingCount,
    );

    const invalidSalesNodes = this.findInvalidSalesNodes(
      nodes,
      edges,
      outgoingCount,
    );

    const isValid =
      orphanNodeIds.length === 0 &&
      thankyouWithOutgoing.length === 0 &&
      invalidSalesNodes.length === 0;

    return {
      isValid,
      orphanNodeIds,
      thankyouWithOutgoing,
      invalidSalesNodes,
    };
  }

  /**
   * Counts incoming edges for each node
   */
  private static countIncomingEdges(
    nodes: FunnelNode[],
    edges: FunnelEdge[],
  ): Record<string, number> {
    const counts: Record<string, number> = {};
    nodes.forEach((n) => {
      counts[n.id] = 0;
    });
    edges.forEach((e) => {
      if (counts[e.targetNodeId] !== undefined) {
        counts[e.targetNodeId] += 1;
      }
    });
    return counts;
  }

  /**
   * Counts outgoing edges for each node
   */
  private static countOutgoingEdges(
    nodes: FunnelNode[],
    edges: FunnelEdge[],
  ): Record<string, number> {
    const counts: Record<string, number> = {};
    nodes.forEach((n) => {
      counts[n.id] = 0;
    });
    edges.forEach((e) => {
      if (counts[e.sourceNodeId] !== undefined) {
        counts[e.sourceNodeId] += 1;
      }
    });
    return counts;
  }

  /**
   * Finds nodes with no connections (orphans)
   * Sales pages are allowed to be orphans (starting point)
   */
  private static findOrphanNodes(
    nodes: FunnelNode[],
    incomingCount: Record<string, number>,
    outgoingCount: Record<string, number>,
  ): string[] {
    return nodes
      .filter((n) => {
        const incoming = incomingCount[n.id] ?? 0;
        const outgoing = outgoingCount[n.id] ?? 0;
        // Sales pages can be orphans (they're the entry point)
        return incoming === 0 && outgoing === 0 && n.type !== "sales";
      })
      .map((n) => n.id);
  }

  /**
   * Finds Thank You nodes that have outgoing edges (invalid)
   */
  private static findThankYouWithOutgoing(
    nodes: FunnelNode[],
    outgoingCount: Record<string, number>,
  ): string[] {
    return nodes
      .filter((n) => n.type === "thankyou" && (outgoingCount[n.id] ?? 0) > 0)
      .map((n) => n.id);
  }

  /**
   * Finds Sales nodes that don't connect properly to Order nodes
   * Rule: Sales pages must have exactly one outgoing edge to an Order page
   */
  private static findInvalidSalesNodes(
    nodes: FunnelNode[],
    edges: FunnelEdge[],
    outgoingCount: Record<string, number>,
  ): string[] {
    return nodes
      .filter((n) => {
        if (n.type !== "sales") {
          return false;
        }

        const outgoing = outgoingCount[n.id] ?? 0;
        if (outgoing !== 1) {
          return true; // Must have exactly one outgoing edge
        }

        // Check if the outgoing edge goes to an Order page
        const outgoingEdge = edges.find((e) => e.sourceNodeId === n.id);
        if (!outgoingEdge) {
          return true;
        }

        const targetNode = nodes.find(
          (st) => st.id === outgoingEdge.targetNodeId,
        );
        return targetNode?.type !== "order";
      })
      .map((n) => n.id);
  }
}
