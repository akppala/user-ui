import leftArrowIcon from "../assets/images/left-arrow.png";
import rightArrowIcon from "../assets/images/arrow-right.png";
import firstPageIcon from "../assets/images/start.png";
import lastPageIcon from "../assets/images/end.png";


interface PaginationProps {
    totalItems: number;
    pageSize: number;
    currentPage: number;
    setPageSize: (pageSize: number) => void;
    onPageChange: (page: number) => void;
}

export function Pagination({ totalItems, pageSize, currentPage, setPageSize, onPageChange }: PaginationProps) {
    const totalPages = Math.ceil(totalItems / pageSize);
    const firstItem = totalItems === 0 ? 0 : currentPage * pageSize + 1;
    const lastItem = Math.min((currentPage + 1) * pageSize, totalItems);
    const firstVisiblePage = Math.min(Math.max(currentPage - 1, 0), Math.max(totalPages - 2, 0));
    const visiblePages = Array.from(
        { length: Math.min(totalPages, 2) },
        (_, index) => firstVisiblePage + index,
    );

    return (
        <div className="pagination-container">
            <div className="pagination">
                <div className="total">Items: {firstItem}-{lastItem} of {totalItems}</div>
                <div className="page-numbers" aria-label="Pagination">
                    <button
                        type="button"
                        className={`rounded-btn page-jump-control ${currentPage === 0 || totalPages <= 1 ? 'disabled' : ''}`}
                        title="First page"
                        aria-label="First page"
                        disabled={currentPage === 0 || totalPages <= 1}
                        onClick={() => onPageChange(0)}
                    >
                        <img src={firstPageIcon} alt="" />
                    </button>
                    <img src={leftArrowIcon} title="Previous page" width="30" height="25" className={`rounded-btn ${currentPage === 0 || totalPages <= 1 ? 'disabled' : ''}`} onClick={() => onPageChange(currentPage - 1)} />
                    {firstVisiblePage > 0 && <span className="pagination-ellipsis" aria-hidden="true">...</span>}
                    {visiblePages.map((page) => (
                        <span
                            key={page}
                            className={`rounded-btn ${page === currentPage ? 'active' : ''}`}
                            aria-current={page === currentPage ? 'page' : undefined}
                            onClick={() => onPageChange(page)}
                        >
                            {page + 1}
                        </span>
                    ))}
                    {firstVisiblePage + visiblePages.length < totalPages && (
                        <span className="pagination-ellipsis" aria-hidden="true">...</span>
                    )}
                    <img src={rightArrowIcon} title="Next page" width="30" height="25" className={`rounded-btn ${currentPage >= totalPages - 1 || totalPages <= 1 ? 'disabled' : ''}`} onClick={() => onPageChange(currentPage + 1)} />
                    <button
                        type="button"
                        className={`rounded-btn page-jump-control ${currentPage >= totalPages - 1 || totalPages <= 1 ? 'disabled' : ''}`}
                        title="Last page"
                        aria-label="Last page"
                        disabled={currentPage >= totalPages - 1 || totalPages <= 1}
                        onClick={() => onPageChange(totalPages - 1)}
                    >
                        <img src={lastPageIcon} alt="" />
                    </button>
                </div>
                <div className="page-select-container">
                    <select className="page-select" value={pageSize} onChange={(event) => setPageSize(Number(event.target.value))}>
                        <option value="1">1</option>
                        <option value="10">10</option>
                        <option value="25">25</option>
                        <option value="50">50</option>
                        <option value="100">100</option>
                    </select>
                </div>
            </div>
        </div>
    );
}