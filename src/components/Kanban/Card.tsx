import { useDraggable } from "@dnd-kit/core";
import { useState, useEffect } from "react";
import type { CardType, ColumnType } from "../../types.ts";

export default function Card({ 
  card, 
  columnId, 
  setColumns 
}: { 
  card: CardType; 
  columnId: string;
  setColumns: (fn: (prev: ColumnType[]) => ColumnType[]) => void;
}) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: card.id,
  });

  const [edit, setEdit] = useState(false);
  const [title, setTitle] = useState(card.title);
  
  // Sync local title state with card prop changes
  useEffect(() => {
    setTitle(card.title);
  }, [card.title]);

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setColumns((prev: ColumnType[]) =>
      prev.map((col) =>
        col.id === columnId
          ? { ...col, cards: col.cards.filter((c) => c.id !== card.id) }
          : col
      )
    );
  };

  const handleEdit = (newTitle: string) => {
    setColumns((prev: ColumnType[]) =>
      prev.map((col) =>
        col.id === columnId
          ? {
              ...col,
              cards: col.cards.map((c) => (c.id === card.id ? { ...c, title: newTitle } : c)),
            }
          : col
      )
    );
  };

  return (
    <div
      ref={setNodeRef}
      style={{ transform: transform ? `translate(${transform.x}px,${transform.y}px)` : "" }}
      className="card"
      onDoubleClick={(e) => {
        e.stopPropagation();
        setEdit(true);
      }}
    >
      {/* Drag handle - only the card content area, not buttons */}
      <div {...listeners} {...attributes} style={{ flex: 1, display: 'flex', alignItems: 'center', cursor: 'grab' }}>
        {edit ? (
          <input
            className="card-input"
            value={title}
            onBlur={() => {
              handleEdit(title);
              setEdit(false);
            }}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === "Enter") {
                handleEdit(title);
                setEdit(false);
              }
            }}
            onChange={(e) => setTitle(e.target.value)}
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
        ) : (
          <span className="card-title">{title}</span>
        )}
      </div>
      <button 
        className="card-delete-btn" 
        onClick={handleDelete}
        onMouseDown={(e) => {
          e.stopPropagation();
          e.preventDefault();
        }}
        title="Delete card"
      >
        🗑️
      </button>
    </div>
  );
}
