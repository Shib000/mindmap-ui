import React, { useState } from 'react';
import { MindmapNode } from '../types';
import './Sidebar.css';

interface SidebarProps {
  selectedNode: MindmapNode | null;
  onUpdateNode: (nodeId: string, updates: Partial<MindmapNode>) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ selectedNode, onUpdateNode }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedSummary, setEditedSummary] = useState('');

  if (!selectedNode) {
    return (
      <div className="sidebar">
        <div className="sidebar-header">
          <h1>Architecture Documentation</h1>
          <p>Interactive component visualization</p>
          <span className="sidebar-icon">⚙️</span>
        </div>
        <div className="sidebar-content">
          <p className="placeholder">Select a node to view details</p>
        </div>
      </div>
    );
  }

  const handleEditClick = () => {
    setIsEditing(true);
    setEditedSummary(selectedNode.summary);
  };

  const handleSave = () => {
    if (editedSummary.trim()) {
      onUpdateNode(selectedNode.id, { summary: editedSummary });
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedSummary(selectedNode.summary);
    setIsEditing(false);
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h1>Architecture Documentation</h1>
        <p>Interactive component visualization</p>
        <span className="sidebar-icon">⚙️</span>
      </div>
      <div className="sidebar-content">
        <div className="breadcrumb">Root</div>
        <h2 className="node-title">{selectedNode.title}</h2>
        <div className="summary-section">
          <div className="summary-header">
            <span className="summary-label">SUMMARY:</span>
            {!isEditing ? (
              <button className="edit-btn" onClick={handleEditClick} title="Edit">
                ✏️
              </button>
            ) : (
              <div className="edit-actions">
                <button className="save-btn" onClick={handleSave}>Save</button>
                <button className="cancel-btn" onClick={handleCancel}>Cancel</button>
              </div>
            )}
          </div>
          {isEditing ? (
            <textarea
              className="summary-edit"
              value={editedSummary}
              onChange={(e) => setEditedSummary(e.target.value)}
              rows={6}
            />
          ) : (
            <p className="summary-text">{selectedNode.summary}</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;


