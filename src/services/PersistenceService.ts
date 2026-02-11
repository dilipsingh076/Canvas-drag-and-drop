/**
 * PersistenceService - Handles funnel storage and retrieval
 * 
 * Manages localStorage persistence and JSON export/import functionality.
 */

import type {
  Funnel,
  SequenceCounters,
  StoredFunnel,
} from "@/domain/types";
import { FUNNEL_STORAGE_KEY, FUNNEL_EXPORT_VERSION } from "@/config/funnelConfig";

export class PersistenceService {
  /**
   * Saves funnel to localStorage
   */
  static saveFunnel(funnel: Funnel, sequenceCounters: SequenceCounters): void {
    try {
      const data: StoredFunnel = {
        nodes: funnel.nodes,
        edges: funnel.edges,
        sequenceCounters,
        version: FUNNEL_EXPORT_VERSION,
        exportedAt: new Date().toISOString(),
      };
      localStorage.setItem(FUNNEL_STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error("Failed to save funnel:", error);
    }
  }

  /**
   * Loads funnel from localStorage
   */
  static loadFunnel(): {
    nodes: Funnel["nodes"];
    edges: Funnel["edges"];
    sequenceCounters: SequenceCounters;
  } | null {
    try {
      const raw = localStorage.getItem(FUNNEL_STORAGE_KEY);
      if (!raw) {
        return null;
      }

      const parsed = JSON.parse(raw) as StoredFunnel | null;
      if (!parsed) {
        return null;
      }

      return {
        nodes: Array.isArray(parsed.nodes) ? parsed.nodes : [],
        edges: Array.isArray(parsed.edges) ? parsed.edges : [],
        sequenceCounters: this.validateSequenceCounters(parsed.sequenceCounters),
      };
    } catch (error) {
      console.error("Failed to load funnel:", error);
      return null;
    }
  }

  /**
   * Validates and normalizes sequence counters
   */
  private static validateSequenceCounters(
    counters: unknown,
  ): SequenceCounters {
    if (
      counters &&
      typeof counters === "object" &&
      "upsell" in counters &&
      "downsell" in counters
    ) {
      const c = counters as { upsell: unknown; downsell: unknown };
      return {
        upsell:
          typeof c.upsell === "number" && Number.isFinite(c.upsell)
            ? c.upsell
            : 0,
        downsell:
          typeof c.downsell === "number" && Number.isFinite(c.downsell)
            ? c.downsell
            : 0,
      };
    }
    return { upsell: 0, downsell: 0 };
  }

  /**
   * Exports funnel as JSON file
   */
  static exportFunnel(funnel: Funnel, sequenceCounters: SequenceCounters): void {
    try {
      const data: StoredFunnel = {
        nodes: funnel.nodes,
        edges: funnel.edges,
        sequenceCounters,
        version: FUNNEL_EXPORT_VERSION,
        exportedAt: new Date().toISOString(),
      };

      const json = JSON.stringify(data, null, 2);
      const blob = new Blob([json], {
        type: "application/json;charset=utf-8",
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `funnel-${Date.now()}.json`;
      anchor.style.display = "none";
      document.body.appendChild(anchor);
      anchor.click();

      setTimeout(() => {
        if (document.body.contains(anchor)) {
          document.body.removeChild(anchor);
        }
        URL.revokeObjectURL(url);
      }, 100);
    } catch (error) {
      console.error("Failed to export funnel:", error);
      alert("Failed to export funnel. Please try again.");
    }
  }

  /**
   * Imports funnel from JSON file
   */
  static async importFunnel(
    file: File,
  ): Promise<{
    nodes: Funnel["nodes"];
    edges: Funnel["edges"];
    sequenceCounters: SequenceCounters;
  } | null> {
    return new Promise((resolve) => {
      if (!file) {
        resolve(null);
        return;
      }

      if (!file.type.includes("json") && !file.name.endsWith(".json")) {
        alert("Please select a valid JSON file.");
        resolve(null);
        return;
      }

      const reader = new FileReader();

      reader.onload = () => {
        try {
          const text = String(reader.result);
          if (!text || text.trim().length === 0) {
            alert("The file is empty. Please select a valid funnel JSON file.");
            resolve(null);
            return;
          }

          const parsed = JSON.parse(text) as StoredFunnel | null;
          if (!parsed) {
            alert("Invalid JSON file. Please select a valid funnel JSON file.");
            resolve(null);
            return;
          }

          if (!parsed.nodes && !parsed.edges) {
            alert(
              "Invalid funnel file format. The file must contain nodes and edges.",
            );
            resolve(null);
            return;
          }

          resolve({
            nodes: Array.isArray(parsed.nodes) ? parsed.nodes : [],
            edges: Array.isArray(parsed.edges) ? parsed.edges : [],
            sequenceCounters: this.validateSequenceCounters(
              parsed.sequenceCounters,
            ),
          });
        } catch (error) {
          console.error("Failed to import funnel:", error);
          alert(
            "Failed to import funnel. The file may be corrupted or in an invalid format.",
          );
          resolve(null);
        }
      };

      reader.onerror = () => {
        alert("Failed to read the file. Please try again.");
        resolve(null);
      };

      reader.readAsText(file);
    });
  }
}
