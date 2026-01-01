export interface MindmapNode {
  id: string;
  title: string;
  summary: string;
  children?: MindmapNode[];
}

export interface NodeState {
  expanded: boolean;
  x?: number;
  y?: number;
}

export interface MindmapState {
  [nodeId: string]: NodeState;
}


