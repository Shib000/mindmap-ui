import React from 'react';
import './ControlBar.css';

interface ControlBarProps {
  onExpandAll: () => void;
  onCollapseAll: () => void;
  onDrillDown: () => void;
  onDrillUp: () => void;
  onFitView: () => void;
  onAddNode: () => void;
  onFullDocumentation: () => void;
  onDownload: () => void;
}

const ControlBar: React.FC<ControlBarProps> = ({
  onExpandAll,
  onCollapseAll,
  onDrillDown,
  onDrillUp,
  onFitView,
  onAddNode,
  onFullDocumentation,
  onDownload,
}) => {
  return (
    <div className="control-bar">
      <div className="control-row">
        <button className="control-btn blue" onClick={onExpandAll} title="Expand All">
          <span className="icon">📂</span>
          <span>Expand All</span>
        </button>
        <button className="control-btn blue" onClick={onCollapseAll} title="Collapse All">
          <span className="icon">📂</span>
          <span>Collapse All</span>
        </button>
        <button className="control-btn blue" onClick={onDrillDown} title="Drill Down">
          <span className="icon">↓</span>
          <span>Drill Down</span>
        </button>
        <button className="control-btn blue" onClick={onDrillUp} title="Drill Up">
          <span className="icon">↑</span>
          <span>Drill Up</span>
        </button>
        <button className="control-btn green" onClick={onFitView} title="Fit View">
          <span className="icon">🎯</span>
          <span>Fit View</span>
        </button>
        <button className="control-btn green" onClick={onAddNode} title="Add Node">
          <span className="icon">+</span>
          <span>Add Node</span>
        </button>
        <button className="control-btn green" onClick={onFullDocumentation} title="Full Documentation">
          <span className="icon">📄</span>
          <span>Full Documentation</span>
        </button>
      </div>
      <div className="control-row">
        <button className="control-btn blue" onClick={onDownload} title="Download">
          <span className="icon">⬇</span>
          <span>Download</span>
        </button>
      </div>
    </div>
  );
};

export default ControlBar;


