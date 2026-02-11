/**
 * Domain Types for Conversion Pathway Studio
 * 
 * Uses PDF terminology: "Funnel", "Node", "Edge", "Palette"
 * This matches the client requirements document exactly.
 */

/**
 * Represents the type/category of a funnel node
 */
export type NodeType =
  | "sales"
  | "order"
  | "upsell"
  | "downsell"
  | "thankyou";

/**
 * A single node in the funnel
 */
export interface FunnelNode {
  readonly id: string;
  readonly type: NodeType;
  title: string;
  readonly createdAt: number;
  readonly updatedAt: number;
}

/**
 * Represents a connection (edge) between two nodes
 */
export interface FunnelEdge {
  readonly id: string;
  readonly sourceNodeId: string;
  readonly targetNodeId: string;
  readonly createdAt: number;
}

/**
 * Complete funnel structure containing all nodes and edges
 */
export interface Funnel {
  readonly id: string;
  readonly name: string;
  nodes: FunnelNode[];
  edges: FunnelEdge[];
  readonly createdAt: number;
  readonly updatedAt: number;
}

/**
 * Sequence counters for auto-numbering upsells and downsells
 */
export interface SequenceCounters {
  upsell: number;
  downsell: number;
}

/**
 * Validation result for funnel structure
 */
export interface FunnelValidation {
  readonly isValid: boolean;
  readonly orphanNodeIds: string[];
  readonly thankyouWithOutgoing: string[];
  readonly invalidSalesNodes: string[];
}

/**
 * Template for creating new nodes (used in Palette)
 */
export interface NodeTemplate {
  readonly type: NodeType;
  readonly label: string;
  readonly description: string;
  readonly icon: string;
  readonly primaryButtonLabel: string;
}

/**
 * Stored funnel data for persistence
 */
export interface StoredFunnel {
  readonly nodes: FunnelNode[];
  readonly edges: FunnelEdge[];
  readonly sequenceCounters: SequenceCounters;
  readonly version: string;
  readonly exportedAt: string;
}
