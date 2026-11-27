export type NodeId =
  | 'user'
  | 'htaccess'
  | 'router'
  | 'utils'
  | 'controller'
  | 'model'
  | 'bdd'
  | 'views'
  | 'templates';

export type NodeCategory =
  | 'client'
  | 'entry'
  | 'helper'
  | 'mvc-control'
  | 'mvc-data'
  | 'mvc-view';

export interface ArchNode {
  id: NodeId;
  label: string;
  subtitle: string;
  badge: string;
  category: NodeCategory;
  /** Coordinates in the virtual diagram canvas */
  x: number;
  y: number;
  color: string; // accent hex
  analogy: string;
  summary: string;
  responsibilities: string[];
  files: {
    path: string;
    note: string;
  }[];
  codePreview?: {
    filename: string;
    language: 'php' | 'sql' | 'apache' | 'html-php';
    code: string;
  };
  globalNote?: string;
}

export interface ArchEdge {
  id: string;
  from: NodeId;
  to: NodeId;
  bidirectional?: boolean;
  dashed?: boolean;
  isReturnHttp?: boolean;
  label: string;
  shortDetail: string;
  curveOffset?: number;
}

export type ScenarioType = 'CREATE' | 'READ' | 'UPDATE' | 'DELETE';

export interface ScenarioStep {
  stepNumber: number;
  title: string;
  focusNode: NodeId;
  /** Secondary nodes involved in this step so they stay bright too */
  involvedNodes: NodeId[];
  /** Edge IDs highlighted with animated pulses during this step */
  activeEdges: string[];
  /** Direction override on bidirectional edges ('forward' = from->to, 'reverse' = to->from, 'both' = both ways) */
  edgeDirection?: 'forward' | 'reverse' | 'both';
  explanation: string;
  keyTakeaway: string;
  codeExample: {
    filename: string;
    language: 'php' | 'sql' | 'apache' | 'html-php';
    code: string;
    /** 1-based line numbers newly added/focused in this micro-step */
    highlightLines?: number[];
  };
}

export interface CrudScenario {
  id: ScenarioType;
  label: string;
  frenchLabel: string;
  httpVerb: string;
  sqlKeyword: string;
  accentColor: string;
  description: string;
  steps: ScenarioStep[];
}
