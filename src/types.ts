export interface TreeNode {
    id: string;
    name: string;
    children?: TreeNode[];
    hasChildren?: boolean;
    isExpanded?: boolean;
  }
  
  export interface CardType {
    id: string;
    title: string;
  }
  
  export interface ColumnType {
    id: string;
    title: string;
    cards: CardType[];
  }
  