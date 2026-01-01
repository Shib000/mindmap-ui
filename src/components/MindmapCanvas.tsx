import React, { useEffect, useRef, useState } from 'react';
import { MindmapNode, MindmapState } from '../types';
import { calculateLayout } from '../utils/layout';
import './MindmapCanvas.css';

interface MindmapCanvasProps {
  root: MindmapNode;
  nodeStates: MindmapState;
  selectedNodeId: string | null;
  onNodeClick: (nodeId: string) => void;
  onNodeHover: (nodeId: string | null) => void;
  onUpdateNodeStates: (updates: Partial<MindmapState>) => void;
  hoveredNodeId: string | null;
  onFitViewRequest?: () => void;
  fitViewTrigger?: number;
}

const MindmapCanvas: React.FC<MindmapCanvasProps> = ({
  root,
  nodeStates,
  selectedNodeId,
  onNodeClick,
  onNodeHover,
  onUpdateNodeStates,
  hoveredNodeId,
  fitViewTrigger,
}) => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Reset transform when fitViewTrigger changes
  useEffect(() => {
    if (fitViewTrigger !== undefined) {
      setTransform({ x: 0, y: 0, scale: 1 });
    }
  }, [fitViewTrigger]);

  useEffect(() => {
    const updateDimensions = () => {
      if (canvasRef.current) {
        setDimensions({
          width: canvasRef.current.clientWidth,
          height: canvasRef.current.clientHeight,
        });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  const positions = calculateLayout(root, nodeStates, dimensions.width, dimensions.height);

  const getNodeColor = (node: MindmapNode, level: number): string => {
    if (node.id === root.id) return '#60a5fa'; // Light blue for root
    if (level === 1) return '#10b981'; // Green for first level
    if (level === 2) return '#f59e0b'; // Orange for second level
    return '#a855f7'; // Purple for third level and beyond
  };

  const getNodeLevel = (nodeId: string, currentNode: MindmapNode, level: number = 0): number => {
    if (currentNode.id === nodeId) return level;
    if (currentNode.children) {
      for (const child of currentNode.children) {
        const found = getNodeLevel(nodeId, child, level + 1);
        if (found !== -1) return found;
      }
    }
    return -1;
  };

  const renderNode = (node: MindmapNode, level: number = 0): React.ReactNode => {
    const pos = positions[node.id];
    if (!pos) return null;

    const isExpanded = nodeStates[node.id]?.expanded !== false;
    const isSelected = selectedNodeId === node.id;
    const isHovered = hoveredNodeId === node.id;
    const nodeLevel = getNodeLevel(node.id, root);
    const color = getNodeColor(node, nodeLevel);

    return (
      <g key={node.id}>
        {/* Render connections to children */}
        {node.children && isExpanded && node.children.map((child) => {
          const childPos = positions[child.id];
          if (!childPos) return null;
          
          return (
            <line
              key={`${node.id}-${child.id}`}
              x1={pos.x}
              y1={pos.y}
              x2={childPos.x}
              y2={childPos.y}
              stroke="#64748b"
              strokeWidth="2"
              className={isHovered || hoveredNodeId === child.id ? 'highlighted-line' : ''}
            />
          );
        })}
        
        {/* Render node */}
        <g
          transform={`translate(${pos.x}, ${pos.y})`}
          className="node-group"
        >
          <ellipse
            cx="0"
            cy="0"
            rx={node.id === root.id ? "140" : "100"}
            ry={node.id === root.id ? "60" : "40"}
            fill={color}
            stroke={isSelected ? "#ffffff" : isHovered ? "#fbbf24" : "#1e293b"}
            strokeWidth={isSelected ? "3" : "2"}
            className={`mindmap-node ${isSelected ? 'selected' : ''} ${isHovered ? 'hovered' : ''}`}
            onClick={() => {
              if (node.children && node.children.length > 0) {
                onUpdateNodeStates({
                  [node.id]: { ...nodeStates[node.id], expanded: !isExpanded },
                });
              }
              onNodeClick(node.id);
            }}
            onMouseEnter={() => onNodeHover(node.id)}
            onMouseLeave={() => onNodeHover(null)}
          />
          <text
            x="0"
            y="0"
            textAnchor="middle"
            dominantBaseline="middle"
            fill="#1e293b"
            fontSize={node.id === root.id ? "16" : "14"}
            fontWeight="600"
            className="node-text"
          >
            {node.title.split(' ').map((word, i, arr) => (
              <tspan key={i} x="0" dy={i === 0 ? 0 : 18}>
                {word}
              </tspan>
            ))}
          </text>
        </g>

        {/* Recursively render children */}
        {node.children && isExpanded && node.children.map((child) => renderNode(child, level + 1))}
      </g>
    );
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 0 && (e.target as HTMLElement).tagName !== 'ellipse') {
      setIsDragging(true);
      setDragStart({ x: e.clientX - transform.x, y: e.clientY - transform.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      setTransform({
        ...transform,
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY * -0.001;
    const newScale = Math.min(Math.max(0.5, transform.scale + delta), 2);
    setTransform({ ...transform, scale: newScale });
  };

  return (
    <div
      ref={canvasRef}
      className="mindmap-canvas"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onWheel={handleWheel}
    >
      <svg
        ref={svgRef}
        width={dimensions.width}
        height={dimensions.height}
        className="mindmap-svg"
      >
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <circle cx="20" cy="20" r="1" fill="#334155" opacity="0.3" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="#1e293b" />
        <rect width="100%" height="100%" fill="url(#grid)" />
        <g 
          className="mindmap-content"
          transform={`translate(${transform.x}, ${transform.y}) scale(${transform.scale})`}
        >
          {renderNode(root)}
        </g>
      </svg>
    </div>
  );
};

export default MindmapCanvas;

