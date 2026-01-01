import React, { useState, useEffect } from 'react';
import { MindmapNode, MindmapState } from './types';
import MindmapCanvas from './components/MindmapCanvas';
import ControlBar from './components/ControlBar';
import Sidebar from './components/Sidebar';
import { getAllNodes } from './utils/layout';
import './App.css';

function App() {
  const [root, setRoot] = useState<MindmapNode | null>(null);
  const [nodeStates, setNodeStates] = useState<MindmapState>({});
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [nextNodeId, setNextNodeId] = useState(1);
  const [fitViewTrigger, setFitViewTrigger] = useState(0);

  // Load data from JSON file
  useEffect(() => {
    fetch('/mindmap-data.json')
      .then((response) => response.json())
      .then((data: MindmapNode) => {
        setRoot(data);
        // Initialize nodes: root and first level expanded, deeper levels collapsed
        const initializeNodeStates = (node: MindmapNode, level: number = 0): MindmapState => {
          const state: MindmapState = {};
          // Expand root (level 0) and first level children (level 1), collapse deeper levels
          state[node.id] = { expanded: level < 2 };
          
          if (node.children) {
            node.children.forEach((child) => {
              Object.assign(state, initializeNodeStates(child, level + 1));
            });
          }
          return state;
        };
        
        const initialState = initializeNodeStates(data);
        setNodeStates(initialState);
        setSelectedNodeId(data.id);
      })
      .catch((error) => {
        console.error('Error loading mindmap data:', error);
      });
  }, []);

  const updateNodeStates = (updates: Partial<MindmapState>) => {
    setNodeStates((prev) => {
      const newState = { ...prev };
      Object.keys(updates).forEach((key) => {
        if (updates[key]) {
          newState[key] = updates[key]!;
        }
      });
      return newState;
    });
  };

  const handleExpandAll = () => {
    if (!root) return;
    const allNodes = getAllNodes(root);
    const updates: MindmapState = {};
    allNodes.forEach((node) => {
      updates[node.id] = { ...nodeStates[node.id], expanded: true };
    });
    setNodeStates((prev) => ({ ...prev, ...updates }));
  };

  const handleCollapseAll = () => {
    if (!root) return;
    const updates: MindmapState = {};
    Object.keys(nodeStates).forEach((nodeId) => {
      updates[nodeId] = { ...nodeStates[nodeId], expanded: false };
    });
    setNodeStates((prev) => ({ ...prev, ...updates }));
  };

  const handleDrillDown = () => {
    if (!selectedNodeId || !root) return;
    // Expand the selected node if it has children
    const findNode = (node: MindmapNode): MindmapNode | null => {
      if (node.id === selectedNodeId) return node;
      if (node.children) {
        for (const child of node.children) {
          const found = findNode(child);
          if (found) return found;
        }
      }
      return null;
    };
    
    const node = findNode(root);
    if (node && node.children && node.children.length > 0) {
      updateNodeStates({ [selectedNodeId]: { ...nodeStates[selectedNodeId], expanded: true } });
    }
  };

  const handleDrillUp = () => {
    if (!selectedNodeId || !root) return;
    // Collapse the selected node
    updateNodeStates({ [selectedNodeId]: { ...nodeStates[selectedNodeId], expanded: false } });
  };

  const handleFitView = () => {
    // Reset view by triggering transform reset in canvas
    setFitViewTrigger(prev => prev + 1);
    if (root) {
      setSelectedNodeId(root.id);
    }
  };

  const handleAddNode = () => {
    if (!root || !selectedNodeId) {
      alert('Please select a node first to add a child node');
      return;
    }

    const newNodeId = `new-node-${nextNodeId}`;
    setNextNodeId((prev) => prev + 1);

    const addNodeToTree = (node: MindmapNode): MindmapNode => {
      if (node.id === selectedNodeId) {
        return {
          ...node,
          children: [
            ...(node.children || []),
            {
              id: newNodeId,
              title: 'New Node',
              summary: 'Enter a description for this node',
              children: [],
            },
          ],
        };
      }
      if (node.children) {
        return {
          ...node,
          children: node.children.map(addNodeToTree),
        };
      }
      return node;
    };

    const updatedRoot = addNodeToTree(root);
    setRoot(updatedRoot);
    updateNodeStates({
      [selectedNodeId]: { ...nodeStates[selectedNodeId], expanded: true },
      [newNodeId]: { expanded: false },
    });
    setSelectedNodeId(newNodeId);
  };

  const handleFullDocumentation = () => {
    // Open a new window or modal with full documentation
    alert('Full documentation feature - This would display all nodes in a document view');
  };

  const handleDownload = () => {
    if (!root) return;
    
    const dataStr = JSON.stringify(root, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'mindmap-data.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleUpdateNode = (nodeId: string, updates: Partial<MindmapNode>) => {
    if (!root) return;

    const updateNodeInTree = (node: MindmapNode): MindmapNode => {
      if (node.id === nodeId) {
        return { ...node, ...updates };
      }
      if (node.children) {
        return {
          ...node,
          children: node.children.map(updateNodeInTree),
        };
      }
      return node;
    };

    const updatedRoot = updateNodeInTree(root);
    setRoot(updatedRoot);
    
    // Optionally save to JSON file (would need backend for actual file write)
    // For now, we'll just update the state
  };

  const selectedNode = root
    ? (() => {
        const findNode = (node: MindmapNode): MindmapNode | null => {
          if (node.id === selectedNodeId) return node;
          if (node.children) {
            for (const child of node.children) {
              const found = findNode(child);
              if (found) return found;
            }
          }
          return null;
        };
        return findNode(root);
      })()
    : null;

  if (!root) {
    return <div className="loading">Loading mindmap...</div>;
  }

  return (
    <div className="app">
      <ControlBar
        onExpandAll={handleExpandAll}
        onCollapseAll={handleCollapseAll}
        onDrillDown={handleDrillDown}
        onDrillUp={handleDrillUp}
        onFitView={handleFitView}
        onAddNode={handleAddNode}
        onFullDocumentation={handleFullDocumentation}
        onDownload={handleDownload}
      />
      <MindmapCanvas
        root={root}
        nodeStates={nodeStates}
        selectedNodeId={selectedNodeId}
        onNodeClick={setSelectedNodeId}
        onNodeHover={setHoveredNodeId}
        onUpdateNodeStates={updateNodeStates}
        hoveredNodeId={hoveredNodeId}
        fitViewTrigger={fitViewTrigger}
      />
      <Sidebar selectedNode={selectedNode} onUpdateNode={handleUpdateNode} />
    </div>
  );
}

export default App;
