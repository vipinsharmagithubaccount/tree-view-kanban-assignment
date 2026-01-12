import { useState } from "react";
import { DndContext } from "@dnd-kit/core";
import Column from "./Column";
import type { ColumnType } from "../../types.ts";
import type { CardType } from "../../types.ts";
import "./kanban.css";

export default function KanbanBoard() {
  const [columns, setColumns] = useState<ColumnType[]>([
    { 
      id: "todo", 
      title: "Todo", 
      cards: [
        { id: "1", title: "Create initial project plan" },
        { id: "2", title: "Design landing page" },
        { id: "3", title: "Review codebase structure" },
      ] 
    },
    { 
      id: "progress", 
      title: "In Progress", 
      cards: [
        { id: "4", title: "Implement authentication" },
        { id: "5", title: "Set up database schema" },
        { id: "6", title: "Fix navbar bugs" },
      ] 
    },
    { 
      id: "done", 
      title: "Done", 
      cards: [
        { id: "7", title: "Organize project repository" },
        { id: "8", title: "Write API documentation" },
      ] 
    },
  ]);

  const moveCard = (cardId: string, targetColumn: string) => {
    let card: CardType | null = null;
    const updated = columns.map((c) => {
      const filtered = c.cards.filter((x) => {
        if (x.id === cardId) card = x;
        return x.id !== cardId;
      });
      return { ...c, cards: filtered };
    });

    setColumns(
      updated.map((c) =>
        c.id === targetColumn && card
          ? { ...c, cards: [...c.cards, card] }
          : c
      )
    );
  };

  return (
    <DndContext onDragEnd={(e: any) => e.over && moveCard(e.active.id as string, e.over.id as string)}>
      <div className="board">
        {columns.map((c) => (
          <Column key={c.id} column={c} setColumns={setColumns} />
        ))}
      </div>
    </DndContext>
  );
}
