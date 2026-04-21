import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  skip: number;
  limit: number;
  total: number;
  onPageChange: (skip: number) => void;
}

export function Pagination({ skip, limit, total, onPageChange }: PaginationProps) {
  const page = Math.floor(skip / limit);
  const totalPages = Math.ceil(total / limit);

  if (totalPages <= 1) return null;

  return (
    <div className="pagination">
      <span className="pagination-info">
        {skip + 1}–{Math.min(skip + limit, total)} of {total}
      </span>
      <div className="pagination-controls">
        <button
          className="icon-btn"
          disabled={page === 0}
          onClick={() => onPageChange(Math.max(0, skip - limit))}
          aria-label="Previous page"
        >
          <ChevronLeft size={16} />
        </button>
        <span className="page-indicator">
          {page + 1} / {totalPages}
        </span>
        <button
          className="icon-btn"
          disabled={page >= totalPages - 1}
          onClick={() => onPageChange(skip + limit)}
          aria-label="Next page"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
