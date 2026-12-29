export default function Pagination({
  currentPage,
  totalPages,
  totalItems,
  pageStart,
  pageSize,
  onPageChange,
}) {
  if (totalItems === 0) return null;

  const firstItem = pageStart + 1;
  const lastItem = Math.min(pageStart + pageSize, totalItems);
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <div className="pagination-wrap">
      <p>
        Showing <strong>{firstItem}–{lastItem}</strong> of{" "}
        <strong>{totalItems}</strong> projects
      </p>

      <div className="pagination">
        <button
          className="page-arrow"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
        >
          ← <span>Previous</span>
        </button>

        {pages.map((page) => (
          <button
            key={page}
            className={`page-number ${currentPage === page ? "selected" : ""}`}
            onClick={() => onPageChange(page)}
            aria-current={currentPage === page ? "page" : undefined}
          >
            {page}
          </button>
        ))}

        <button
          className="page-arrow"
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages}
        >
          <span>Next</span> →
        </button>
      </div>
    </div>
  );
}
