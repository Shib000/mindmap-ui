# Interactive Mindmap UI

An interactive, data-driven mindmap visualization application built with React and TypeScript. This application allows users to explore hierarchical data structures through an intuitive visual interface with rich interaction capabilities.

## Features

### Core Functionality
- **Data-Driven Visualization**: The entire mindmap is generated from a JSON data file (`public/mindmap-data.json`)
- **Hierarchical Node Display**: Visualizes parent-child relationships with color-coded nodes
- **Interactive Navigation**: Click nodes to expand/collapse, hover for quick info, and select for detailed view
- **Side Panel Documentation**: Right sidebar displays detailed information about selected nodes
- **Edit Capabilities**: Edit node summaries directly from the UI
- **Export Functionality**: Download the current mindmap structure as JSON

### Interactive Controls
- **Expand All**: Expands all nodes in the mindmap
- **Collapse All**: Collapses all nodes except the root
- **Drill Down**: Expands the currently selected node's children
- **Drill Up**: Collapses the currently selected node
- **Fit View**: Resets the view (refresh)
- **Add Node**: Adds a new child node to the currently selected node
- **Full Documentation**: Placeholder for full documentation view
- **Download**: Exports the mindmap data as JSON

## Technologies Used

- **React 19.2.3**: Modern React library for building the user interface
- **TypeScript 4.9.5**: Type-safe JavaScript for better code quality and maintainability
- **D3.js 7.9.0**: Data visualization library (currently used for utility functions; layout is custom-implemented)
- **CSS3**: Custom styling for a dark theme matching the reference design

## Project Structure

```
mindmap-ui/
├── public/
│   └── mindmap-data.json       # Data file - modify this to update the mindmap
├── src/
│   ├── components/
│   │   ├── ControlBar.tsx      # Top control buttons
│   │   ├── ControlBar.css
│   │   ├── MindmapCanvas.tsx   # Main visualization component
│   │   ├── MindmapCanvas.css
│   │   ├── Sidebar.tsx         # Right panel for node details
│   │   └── Sidebar.css
│   ├── utils/
│   │   └── layout.ts           # Layout calculation utilities
│   ├── types.ts                # TypeScript type definitions
│   ├── App.tsx                 # Main application component
│   └── App.css
└── README.md
```

## Architecture & Data Flow

### Data Flow

1. **Data Loading**: 
   - Application loads `mindmap-data.json` from the `public` folder on startup
   - JSON structure defines the hierarchical node tree with `id`, `title`, `summary`, and optional `children`

2. **State Management**:
   - `root`: Contains the entire mindmap tree structure
   - `nodeStates`: Tracks expansion state (`expanded: boolean`) for each node
   - `selectedNodeId`: Currently selected node for sidebar display
   - `hoveredNodeId`: Node currently being hovered for visual feedback

3. **Rendering Pipeline**:
   - `calculateLayout()`: Computes node positions using a radial/hierarchical layout algorithm
   - Positions are calculated based on:
     - Parent-child relationships
     - Expansion state (collapsed nodes don't render children)
     - Canvas dimensions
   - SVG rendering: Nodes and connections are rendered using SVG elements

4. **User Interactions**:
   - **Click**: Toggles node expansion/collapse and updates selection
   - **Hover**: Highlights nodes and connections
   - **Edit**: Updates node data in state (currently persists only in session)
   - **Add Node**: Dynamically adds new nodes to the tree structure
   - **Pan/Zoom**: Canvas supports panning (drag) and zooming (scroll wheel)

### Layout Algorithm

The layout uses a **radial hierarchical** approach:
- Root node is centered
- Children are positioned in a circle around their parent
- Each level uses a radius that decreases (75% of parent level)
- Angles are evenly distributed around the parent
- Initial level starts at -90 degrees (top) for better visual balance

### Component Responsibilities

- **App.tsx**: 
  - Main container component
  - Manages global state (root data, node states, selection)
  - Handles data loading and updates
  - Coordinates between child components

- **MindmapCanvas.tsx**:
  - Renders the SVG-based visualization
  - Handles user interactions (click, hover, pan, zoom)
  - Calculates and displays node positions and connections
  - Manages view transformations (pan/zoom)

- **Sidebar.tsx**:
  - Displays selected node information
  - Provides edit functionality for node summaries
  - Shows breadcrumb navigation

- **ControlBar.tsx**:
  - Provides global control actions
  - Triggers bulk operations (expand all, collapse all, etc.)

## How to Use

### Installation

```bash
npm install
```

### Running the Application

```bash
npm start
```

The application will open at `http://localhost:3000`

### Modifying the Mindmap

To update the mindmap structure:

1. Edit `public/mindmap-data.json`
2. The JSON structure should follow this format:

```json
{
  "id": "unique-node-id",
  "title": "Node Title",
  "summary": "Detailed description of the node",
  "children": [
    {
      "id": "child-node-id",
      "title": "Child Title",
      "summary": "Child description",
      "children": []
    }
  ]
}
```

3. Save the file and refresh the browser - the mindmap will update automatically

### Key Interactions

- **Select a node**: Click on any node to view its details in the sidebar
- **Expand/Collapse**: Click on a node with children to toggle its expansion
- **Hover**: Hover over nodes to highlight connections
- **Edit**: Click the edit icon (✏️) in the sidebar to modify a node's summary
- **Add Node**: Click "Add Node" button, then select a node to add a child to it
- **Pan**: Click and drag on empty canvas area
- **Zoom**: Use mouse wheel to zoom in/out
- **Download**: Click "Download" to export current data structure as JSON

## Design Decisions

### Why Custom Layout Instead of D3 Force?
- **Predictability**: Radial hierarchical layout provides consistent, readable structure
- **Performance**: Pre-calculated positions are more performant than force simulations
- **Control**: Fine-grained control over node spacing and positioning

### Why SVG Instead of Canvas?
- **Scalability**: Vector graphics scale without quality loss
- **Interactivity**: Built-in event handling for hover, click, etc.
- **Accessibility**: Text elements are selectable and screen-reader friendly
- **CSS Styling**: Can use CSS for transitions and hover effects

### State Management Approach
- Uses React's built-in `useState` hooks
- State is lifted to App component for easy coordination
- No external state management library needed for this scale

### Data Format Choice (JSON)
- **Universal**: JSON is widely supported and human-readable
- **Flexible**: Easy to extend with additional fields
- **Tool-friendly**: Can be validated, edited, and generated with various tools

## Limitations & Future Improvements

### Current Limitations
- Edit changes are session-only (not persisted to JSON file)
- Fit View currently just refreshes (could implement proper viewport centering)
- Full Documentation feature is a placeholder
- Node titles cannot be edited directly (only summaries)
- No undo/redo functionality

### Potential Enhancements
- **Backend Integration**: Persist edits to server/database
- **Advanced Layouts**: Support for different layout algorithms (tree, force-directed, etc.)
- **Node Styling**: Custom colors, shapes per node
- **Search & Filter**: Find nodes by title/content
- **Keyboard Navigation**: Arrow keys for node navigation
- **Image Support**: Allow images/icons on nodes
- **Export Formats**: Export as PNG, SVG, PDF
- **Undo/Redo**: History management for edits
- **Drag & Drop**: Reorganize nodes by dragging

## Screenshots

### Full Mindmap View
![Full Mindmap View](./screenshots/full-mindmap.png)
*The complete mindmap visualization showing all expanded nodes*

### Hover Interaction
![Hover Interaction](./screenshots/hover-interaction.png)
*Hovering over a node highlights it and its connections*

### Node Selection & Sidebar
![Node Selection](./screenshots/node-selection.png)
*Selecting a node displays detailed information in the sidebar*

### Expanded and Collapsed States
![Expanded State](./screenshots/expanded-state.png)
*Nodes can be expanded to show children*

![Collapsed State](./screenshots/collapsed-state.png)
*Collapsed nodes hide their children*

### Edit Mode
![Edit Mode](./screenshots/edit-mode.png)
*Editing a node's summary in the sidebar*

## Demo Video

[Link to demo video](https://drive.google.com/file/d/YOUR_VIDEO_ID/view)
*Note: Please record and upload a demo video showing:*
- *Full mindmap view*
- *Hover interactions*
- *Node selection and sidebar*
- *Expand/collapse functionality*
- *Edit functionality*
- *Add node functionality*
- *Download/export*

## Browser Compatibility

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## License

This project was created as an assignment submission.

## Author

Created as part of a Frontend Development Internship assignment.
