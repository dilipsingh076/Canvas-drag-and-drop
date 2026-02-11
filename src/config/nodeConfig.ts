/**
 * Configuration for node types, templates, and styling
 *
 * Uses PDF terminology: "Node", "Palette", "Funnel"
 */

import type { NodeTemplate, NodeType } from "@/domain/types";

/**
 * Available node templates for the Palette
 */
export const nodeTemplates: NodeTemplate[] = [
  {
    type: "sales",
    label: "Sales Page",
    description: "Landing page that introduces your product",
    icon: "🛍️",
    primaryButtonLabel: "Learn More",
  },
  {
    type: "order",
    label: "Order Page",
    description: "Checkout and payment page",
    icon: "💳",
    primaryButtonLabel: "Buy Now",
  },
  {
    type: "upsell",
    label: "Upsell",
    description: "Offer additional products at higher price",
    icon: "🚀",
    primaryButtonLabel: "Add to Order",
  },
  {
    type: "downsell",
    label: "Downsell",
    description: "Offer alternative at lower price",
    icon: "🏷️",
    primaryButtonLabel: "Get This Instead",
  },
  {
    type: "thankyou",
    label: "Thank You",
    description: "Final confirmation page",
    icon: "🎉",
    primaryButtonLabel: "Continue",
  },
];

/**
 * Color scheme for each node type
 */
export const nodeColors: Record<NodeType, string> = {
  sales: "blue",
  order: "green",
  upsell: "purple",
  downsell: "orange",
  thankyou: "gray",
};

/**
 * Background color classes for node cards
 */
export const nodeBgClasses: Record<NodeType, string> = {
  sales: "bg-blue-50 border-blue-200",
  order: "bg-green-50 border-green-200",
  upsell: "bg-purple-50 border-purple-200",
  downsell: "bg-orange-50 border-orange-200",
  thankyou: "bg-gray-50 border-gray-200",
};

/**
 * Text color classes for node cards
 */
export const nodeTextClasses: Record<NodeType, string> = {
  sales: "text-blue-900",
  order: "text-green-900",
  upsell: "text-purple-900",
  downsell: "text-orange-900",
  thankyou: "text-gray-900",
};

/**
 * Badge color classes for node type indicators
 */
export const nodeBadgeClasses: Record<NodeType, string> = {
  sales: "bg-blue-100 text-blue-800 border-blue-300",
  order: "bg-green-100 text-green-800 border-green-300",
  upsell: "bg-purple-100 text-purple-800 border-purple-300",
  downsell: "bg-orange-100 text-orange-800 border-orange-300",
  thankyou: "bg-gray-100 text-gray-800 border-gray-300",
};

/**
 * Button color classes for primary buttons
 */
export const nodeButtonClasses: Record<NodeType, string> = {
  sales: "bg-blue-500 hover:bg-blue-600",
  order: "bg-green-500 hover:bg-green-600",
  upsell: "bg-purple-500 hover:bg-purple-600",
  downsell: "bg-orange-500 hover:bg-orange-600",
  thankyou: "bg-gray-500 hover:bg-gray-600",
};

/**
 * Default titles for each node type
 */
export const defaultNodeTitles: Record<NodeType, string> = {
  sales: "Sales Page",
  order: "Order Page",
  upsell: "Upsell",
  downsell: "Downsell",
  thankyou: "Thank You",
};

/**
 * Minimap colors for ReactFlow
 */
export const minimapColors: Record<NodeType, string> = {
  sales: "#3b82f6",
  order: "#10b981",
  upsell: "#8b5cf6",
  downsell: "#f97316",
  thankyou: "#6b7280",
};
