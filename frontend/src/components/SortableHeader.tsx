import { ChevronDown, ChevronUp, ChevronsUpDown } from "lucide-react";
import type { SortOrder } from "../types";

interface SortableHeaderProps {
  label: string;
  field: string;
  currentSort: string;
  currentOrder: SortOrder;
  onSort: (field: string) => void;
}

export function SortableHeader({
  label,
  field,
  currentSort,
  currentOrder,
  onSort,
}: SortableHeaderProps) {
  const isActive = currentSort === field;
  return (
    <th className="th-sortable" onClick={() => onSort(field)}>
      <span>{label}</span>
      {isActive ? (
        currentOrder === "asc" ? (
          <ChevronUp size={14} />
        ) : (
          <ChevronDown size={14} />
        )
      ) : (
        <ChevronsUpDown size={14} className="sort-inactive" />
      )}
    </th>
  );
}
