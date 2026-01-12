import TreeView from "./components/TreeView/TreeView";
import KanbanBoard from "./components/Kanban/KanbanBoard";

export default function App() {
  return (
    <div className="app">
      <div className="app-section">
        <h2>Tree View</h2>
        <TreeView />
      </div>
      <div className="app-section">
        <h2>Kanban Board</h2>
        <KanbanBoard />
      </div>
    </div>
  );
}
