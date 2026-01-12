import { useState } from "react";
import { DndContext, DragOverlay } from "@dnd-kit/core";
import type { DragEndEvent, DragStartEvent } from "@dnd-kit/core";
import type { TreeNode } from "../../types.ts";
import TreeNodeItem from "./TreeNodeItem";
import "./tree.css";

const mockLoadChildren = (): Promise<TreeNode[]> =>
  new Promise((res) =>
    setTimeout(() => {
      res([
        { id: crypto.randomUUID(), name: "Lazy Child 1" },
        { id: crypto.randomUUID(), name: "Lazy Child 2" },
      ]);
    }, 800)
  );

export default function TreeView() {
  const [tree, setTree] = useState<TreeNode[]>([
    {
      id: "1",
      name: "Root",
      hasChildren: true,
    },
  ]);
  const [activeId, setActiveId] = useState<string | null>(null);

  const updateTree = (nodes: TreeNode[], cb: (n: TreeNode) => void): TreeNode[] =>
    nodes.map((n) => {
      if ((cb(n) as unknown as boolean)) return { ...n };
      if (n.children) n.children = updateTree(n.children, cb);
      return { ...n };
    });

  const toggle = async (node: TreeNode) => {
    if (!node.isExpanded && node.hasChildren && !node.children) {
      // Lazy load children
      const loadedChildren = await mockLoadChildren();
      setTree(
        updateTree(tree, (n) => {
          if (n.id === node.id) {
            n.children = loadedChildren;
            n.isExpanded = true;
            return true;
          }
          return false;
        })
      );
    } else {
      // Just toggle expanded state
      setTree(
        updateTree(tree, (n) => {
          if (n.id === node.id) {
            n.isExpanded = !n.isExpanded;
            return true;
          }
          return false;
        })
      );
    }
  };

  const addNode = (parentId: string, name?: string) => {
    let nodeName: string | undefined = name;
    if (!nodeName) {
      const promptResult = prompt("Node name");
      if (!promptResult) return;
      nodeName = promptResult;
    }
    if (!nodeName) return; // Extra check for type safety
    
    setTree(
      updateTree(tree, (n) => {
        if (n.id === parentId) {
          n.children = [...(n.children || []), { id: crypto.randomUUID(), name: nodeName }];
          n.isExpanded = true;
          n.hasChildren = true;
          return true;
        }
        return false;
      })
    );
  };

  const deleteNode = (id: string) => {
    if (!window.confirm("Delete node and subtree?")) return;
    const remove = (nodes: TreeNode[]): TreeNode[] =>
      nodes.filter((n) => n.id !== id).map((n) => ({
        ...n,
        children: n.children ? remove(n.children) : undefined,
      }));
    setTree(remove(tree));
  };

  const editNode = (id: string, name: string) => {
    setTree(
      updateTree(tree, (n) => {
        if (n.id === id) {
          n.name = name;
          return true;
        }
        return false;
      })
    );
  };

  // Find a node by ID in the tree
  const findNode = (nodes: TreeNode[], id: string): TreeNode | null => {
    for (const node of nodes) {
      if (node.id === id) return node;
      if (node.children) {
        const found = findNode(node.children, id);
        if (found) return found;
      }
    }
    return null;
  };

  // Get the path to a node (for checking if target is descendant of source)
  const getNodePath = (nodes: TreeNode[], targetId: string, path: string[] = []): string[] | null => {
    for (const node of nodes) {
      const currentPath = [...path, node.id];
      if (node.id === targetId) return currentPath;
      if (node.children) {
        const found = getNodePath(node.children, targetId, currentPath);
        if (found) return found;
      }
    }
    return null;
  };

  // Remove a node from the tree
  const removeNodeFromTree = (nodes: TreeNode[], id: string): TreeNode[] => {
    return nodes
      .filter((n) => n.id !== id)
      .map((n) => ({
        ...n,
        children: n.children ? removeNodeFromTree(n.children, id) : undefined,
      }));
  };

  // Insert a node into the tree at a specific location
  const insertNodeAtLocation = (
    nodes: TreeNode[],
    nodeToInsert: TreeNode,
    targetParentId: string | null,
    targetIndex?: number
  ): TreeNode[] => {
    if (targetParentId === null) {
      // Insert at root level
      const result = [...nodes];
      if (targetIndex !== undefined) {
        result.splice(targetIndex, 0, nodeToInsert);
      } else {
        result.push(nodeToInsert);
      }
      return result;
    }

    return nodes.map((n) => {
      if (n.id === targetParentId) {
        const children = n.children || [];
        const newChildren = [...children];
        if (targetIndex !== undefined) {
          newChildren.splice(targetIndex, 0, nodeToInsert);
        } else {
          newChildren.push(nodeToInsert);
        }
        return { ...n, children: newChildren, hasChildren: true, isExpanded: true };
      }
      if (n.children) {
        return {
          ...n,
          children: insertNodeAtLocation(n.children, nodeToInsert, targetParentId, targetIndex),
        };
      }
      return n;
    });
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over || active.id === over.id) return;

    const draggedNode = findNode(tree, active.id as string);
    if (!draggedNode) return;

    // Find parent helper function
    const findParent = (nodes: TreeNode[], childId: string, parent: TreeNode | null = null): TreeNode | null => {
      for (const node of nodes) {
        if (node.id === childId) return parent;
        if (node.children) {
          const found = findParent(node.children, childId, node);
          if (found !== null) return found;
        }
      }
      return null;
    };

    // Get source path to check if target is descendant (before removal)
    const sourcePath = getNodePath(tree, active.id as string);
    if (sourcePath) {
      const targetPath = getNodePath(tree, over.id as string);
      // Prevent moving node into its own subtree
      if (targetPath && targetPath.slice(0, sourcePath.length).join(",") === sourcePath.join(",")) {
        return;
      }
    }

    // Get parent info BEFORE removal
    const draggedParent = findParent(tree, active.id as string);
    const draggedParentId = draggedParent ? draggedParent.id : null;
    
    // Find target node and its parent BEFORE removal
    const overNode = findNode(tree, over.id as string);
    if (!overNode) return;
    
    const overParent = findParent(tree, over.id as string);
    const overParentId = overParent ? overParent.id : null;
    
    // Determine where to insert BEFORE removal
    let finalParentId: string | null = null;
    let insertIndex: number | undefined = undefined;
    const targetHasChildren = overNode.hasChildren || (overNode.children && overNode.children.length > 0);
    const isSameParent = draggedParentId === overParentId;
    
    // Calculate insert position based on current tree state
    if (isSameParent) {
      // Reordering within same level
      if (overParent) {
        finalParentId = overParentId;
        const siblings = overParent.children || [];
        const overIndex = siblings.findIndex((n) => n.id === over.id);
        const draggedIndex = siblings.findIndex((n) => n.id === active.id);
        
        // Calculate correct insertion index
        if (draggedIndex < overIndex) {
          // Moving down - insert at target position (will shift after removal)
          insertIndex = overIndex;
        } else {
          // Moving up - insert after target
          insertIndex = overIndex + 1;
        }
      } else {
        // Root level reordering
        finalParentId = null;
        const rootIndex = tree.findIndex((n) => n.id === over.id);
        const draggedIndex = tree.findIndex((n) => n.id === active.id);
        
        if (draggedIndex < rootIndex) {
          insertIndex = rootIndex;
        } else {
          insertIndex = rootIndex + 1;
        }
      }
    } else if (targetHasChildren) {
      // Drop as child of target node
      finalParentId = over.id as string;
      const targetChildren = overNode.children || [];
      insertIndex = targetChildren.length;
    } else if (overParent) {
      // Drop as sibling after target
      finalParentId = overParentId;
      const siblings = overParent.children || [];
      const overIndex = siblings.findIndex((n) => n.id === over.id);
      insertIndex = overIndex >= 0 ? overIndex + 1 : undefined;
    } else {
      // Drop at root level after target
      finalParentId = null;
      const rootIndex = tree.findIndex((n) => n.id === over.id);
      insertIndex = rootIndex >= 0 ? rootIndex + 1 : undefined;
    }

    // Remove from old location
    const treeWithoutDragged = removeNodeFromTree(tree, active.id as string);
    
    // Adjust insert index if we removed a node before the target in the same parent
    if (isSameParent && insertIndex !== undefined) {
      const draggedParentBeforeRemoval = draggedParent || null;
      if (draggedParentBeforeRemoval) {
        const siblingsBefore = draggedParentBeforeRemoval.children || [];
        const draggedIndex = siblingsBefore.findIndex((n) => n.id === active.id);
        const overIndexBefore = siblingsBefore.findIndex((n) => n.id === over.id);
        if (draggedIndex < overIndexBefore && draggedIndex >= 0) {
          // We removed a node before the target, so the target index shifted
          insertIndex = overIndexBefore - 1;
        }
      } else {
        // Root level
        const draggedIndex = tree.findIndex((n) => n.id === active.id);
        const overIndexBefore = tree.findIndex((n) => n.id === over.id);
        if (draggedIndex < overIndexBefore && draggedIndex >= 0) {
          insertIndex = overIndexBefore - 1;
        }
      }
    }

    // Insert at new location
    const newTree = insertNodeAtLocation(treeWithoutDragged, draggedNode, finalParentId, insertIndex);
    setTree(newTree);
  };

  const activeNode = activeId ? findNode(tree, activeId) : null;

  return (
    <DndContext onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="tree">
        {tree.map((node, index) => (
          <TreeNodeItem
            key={node.id}
            node={node}
            onToggle={toggle}
            onAdd={addNode}
            onDelete={deleteNode}
            onEdit={editNode}
            level={0}
            isLast={index === tree.length - 1}
          />
        ))}
      </div>
      <DragOverlay>
        {activeNode ? (
          <div className="node-drag-overlay">
            <div className={`node-icon ${0 === 0 ? 'root' : 'child'}`}>
              {activeNode.name.charAt(0).toUpperCase()}
            </div>
            <div className="node-label-box">
              <span className="node-label">{activeNode.name}</span>
            </div>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
