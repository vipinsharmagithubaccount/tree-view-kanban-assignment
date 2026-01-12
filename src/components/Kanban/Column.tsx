import { useDroppable } from "@dnd-kit/core";
import Card from "./Card";
import type { ColumnType } from "../../types.ts";

export default function Column({
  column,
  setColumns,
}: {
  column: ColumnType;
  setColumns: any;
}) {
  const { setNodeRef } = useDroppable({ id: column.id });

  const addCard = () => {
    const title = prompt("Card title");
    if (!title) return;
    setColumns((prev: ColumnType[]) =>
      prev.map((c) =>
        c.id === column.id
          ? { ...c, cards: [...c.cards, { id: crypto.randomUUID(), title }] }
          : c
      )
    );
  };

  const getHeaderColor = () => {
    switch (column.id) {
      case "todo":
        return "#4A90E2";
      case "progress":
        return "#E24A4A";
      case "done":
        return "#7ED321";
      default:
        return "#999";
    }
  };

  return (
    <div className="column" ref={setNodeRef}>
      <div className="column-header" style={{ backgroundColor: getHeaderColor() }}>
        <span className="column-title">{column.title}</span>
        <span className="column-count">{column.cards.length}</span>
        <span className="column-add-icon">+</span>
      </div>
      <button className="add-card-btn" onClick={addCard}>
        <span className="add-icon">+</span>
        <span>Add Card</span>
      </button>
      <div className="cards-container">
        {column.cards.map((card) => (
          <Card key={card.id} card={card} columnId={column.id} setColumns={setColumns} />
        ))}
      </div>
    </div>
  );
}
