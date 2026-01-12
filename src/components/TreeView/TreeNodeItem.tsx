import { useState, useEffect } from "react";
import { useDraggable, useDroppable } from "@dnd-kit/core";
import type { TreeNode } from "../../types.ts";

interface Props {
  node: TreeNode;
  onToggle: (n: TreeNode) => void;
  onAdd: (id: string, name?: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, name: string) => void;
}

export default function TreeNodeItem({
  node,
  onToggle,
  onAdd,
  onDelete,
  onEdit,
  level = 0,
  isLast = false,
}: Props & { level?: number; isLast?: boolean }) {
  const [edit, setEdit] = useState(false);
  const [name, setName] = useState(node.name);
  const [showAddInput, setShowAddInput] = useState(false);
  const [newChildName, setNewChildName] = useState("");
  
  // Sync local name state with node prop changes
  useEffect(() => {
    setName(node.name);
  }, [node.name]);
  
  // Get first letter of node name for icon
  const iconLetter = node.name.charAt(0).toUpperCase();
  const isRoot = level === 0;
  const hasChildren = node.hasChildren || (node.children && node.children.length > 0);
  const showChildren = node.isExpanded && node.children;
  
  // Determine expand/collapse icon
  const expandIcon = hasChildren ? (node.isExpanded ? "▼" : "▶") : "";

  // Drag and drop
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: node.id,
    data: { node, level },
  });

  const { setNodeRef: setDroppableRef, isOver } = useDroppable({
    id: node.id,
    data: { node, level },
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        opacity: isDragging ? 0.5 : 1,
      }
    : { opacity: isDragging ? 0.5 : 1 };

  // Combine refs for drag and drop
  const setRefs = (element: HTMLDivElement | null) => {
    setNodeRef(element);
    setDroppableRef(element);
  };

  return (
    <div 
      className={`tree-node-wrapper ${isRoot ? 'root-node' : ''} ${isOver ? 'drop-over' : ''} ${isDragging ? 'dragging' : ''}`}
      ref={setRefs}
      style={style}
    >
      <div className="tree-node">
        {/* Connecting lines */}
        {level > 0 && (
          <>
            <div className={`tree-line vertical ${isLast ? 'last' : ''}`}></div>
            <div className="tree-line horizontal"></div>
          </>
        )}
        
        {/* Node content */}
        <div className="node-content">
          {/* Expand/Collapse indicator and Circular icon with letter */}
          {hasChildren && (
            <button
              className="expand-toggle-btn"
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                onToggle(node);
              }}
              onMouseDown={(e) => e.stopPropagation()}
              title={node.isExpanded ? "Collapse" : "Expand"}
            >
              {expandIcon}
            </button>
          )}
          {!hasChildren && <span className="expand-toggle-placeholder"></span>}
          
          {/* Drag handle - only the icon area */}
          <div 
            className={`node-icon ${isRoot ? 'root' : 'child'}`}
            {...listeners}
            {...attributes}
            style={{ cursor: 'grab' }}
          >
            {iconLetter}
          </div>
          
          {/* Label box */}
          <div className="node-label-box">
            {edit ? (
              <input
                className="node-label-input"
                value={name}
                onBlur={() => {
                  onEdit(node.id, name);
                  setEdit(false);
                }}
                onKeyDown={(e) => {
                  e.stopPropagation();
                  if (e.key === 'Enter') {
                    onEdit(node.id, name);
                    setEdit(false);
                  }
                }}
                onChange={(e) => setName(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                onMouseDown={(e) => e.stopPropagation()}
                autoFocus
              />
            ) : (
              <span 
                className="node-label" 
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  setEdit(true);
                }}
                onMouseDown={(e) => {
                  // Don't start drag on label
                  e.stopPropagation();
                }}
              >
                {node.name}
              </span>
            )}
            <button 
              className="node-add-btn" 
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                setShowAddInput(true);
              }}
              onMouseDown={(e) => {
                e.stopPropagation();
                e.preventDefault();
              }}
              title="Add child"
            >
              +
            </button>
            <button 
              className="node-delete-btn" 
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                onDelete(node.id);
              }}
              onMouseDown={(e) => {
                e.stopPropagation();
                e.preventDefault();
              }}
              title="Delete node"
            >
              ✕
            </button>
          </div>
        </div>
        
        {/* Inline add child input */}
        {showAddInput && (
          <div 
            className="add-child-input-wrapper" 
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
            }}
            onMouseDown={(e) => {
              e.stopPropagation();
              e.preventDefault();
            }}
          >
            <input
              className="add-child-input"
              placeholder="Enter child name..."
              value={newChildName}
              onChange={(e) => setNewChildName(e.target.value)}
              onKeyDown={(e) => {
                e.stopPropagation();
                if (e.key === 'Enter' && newChildName.trim()) {
                  const tempName = newChildName.trim();
                  setNewChildName("");
                  setShowAddInput(false);
                  onAdd(node.id, tempName);
                } else if (e.key === 'Escape') {
                  setShowAddInput(false);
                  setNewChildName("");
                }
              }}
              onBlur={() => {
                if (newChildName.trim()) {
                  const tempName = newChildName.trim();
                  setNewChildName("");
                  setShowAddInput(false);
                  onAdd(node.id, tempName);
                } else {
                  setShowAddInput(false);
                }
              }}
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
              }}
              onMouseDown={(e) => {
                e.stopPropagation();
                e.preventDefault();
              }}
              autoFocus
            />
          </div>
        )}
      </div>

      {/* Children */}
      {showChildren && (
        <div className={`tree-children level-${level + 1}`}>
          {node.children!.map((c, index) => (
            <TreeNodeItem
              key={c.id}
              node={c}
              onToggle={onToggle}
              onAdd={onAdd}
              onDelete={onDelete}
              onEdit={onEdit}
              level={level + 1}
              isLast={index === node.children!.length - 1}
            />
          ))}
        </div>
      )}
      
      {/* Vertical line extension for non-last nodes */}
      {!isLast && level > 0 && <div className="tree-line vertical-extension"></div>}
    </div>
  );
}
