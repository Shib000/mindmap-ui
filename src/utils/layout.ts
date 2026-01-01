import { MindmapNode } from '../types';

export function calculateLayout(
  root: MindmapNode,
  nodeStates: { [key: string]: { expanded: boolean; x?: number; y?: number } },
  width: number,
  height: number
): { [key: string]: { x: number; y: number } } {
  const positions: { [key: string]: { x: number; y: number } } = {};
  
  if (width === 0 || height === 0) return positions;
  
  // Central node position
  positions[root.id] = { x: width / 2, y: height / 2 };
  
  // Calculate positions for children recursively
  function layoutNode(node: MindmapNode, parentX: number, parentY: number, angle: number, radius: number, level: number) {
    if (!node.children || !nodeStates[node.id]?.expanded) return;
    
    const childCount = node.children.length;
    if (childCount === 0) return;
    
    const angleStep = (2 * Math.PI) / childCount;
    const startAngle = angle - (childCount - 1) * angleStep / 2;
    
    node.children.forEach((child, index) => {
      const childAngle = startAngle + index * angleStep;
      const childX = parentX + radius * Math.cos(childAngle);
      const childY = parentY + radius * Math.sin(childAngle);
      
      positions[child.id] = { x: childX, y: childY };
      
      // Recursively layout grandchildren with increased radius
      const nextRadius = radius * 0.75;
      layoutNode(child, childX, childY, childAngle, nextRadius, level + 1);
    });
  }
  
  // Initial layout for root children
  const initialRadius = Math.min(width, height) * 0.3;
  layoutNode(root, width / 2, height / 2, -Math.PI / 2, initialRadius, 1);
  
  return positions;
}

export function getAllNodes(node: MindmapNode): MindmapNode[] {
  const nodes = [node];
  if (node.children) {
    node.children.forEach(child => {
      nodes.push(...getAllNodes(child));
    });
  }
  return nodes;
}

