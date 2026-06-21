import { Pagination as BSPagination } from 'react-bootstrap';

const Pagination = ({ currentPage, totalPages, onPageChange }) => {
    if (totalPages <= 1) return null;

    const getPageNumbers = () => {
        const pages = [];
        const maxVisible = 5;
        let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
        let end = Math.min(totalPages, start + maxVisible - 1);

        if (end - start + 1 < maxVisible) {
            start = Math.max(1, end - maxVisible + 1);
        }

        for (let i = start; i <= end; i++) {
            pages.push(i);
        }

        return pages;
    };

    const pageNumbers = getPageNumbers();

    return (
        <div className="d-flex justify-content-center mt-4">
            <BSPagination>
                <BSPagination.Prev 
                    onClick={() => onPageChange(currentPage - 1)} 
                    disabled={currentPage === 1} 
                />
                
                {pageNumbers[0] > 1 && (
                    <>
                        <BSPagination.Item onClick={() => onPageChange(1)}>
                            1
                        </BSPagination.Item>
                        {pageNumbers[0] > 2 && (
                            <BSPagination.Ellipsis disabled />
                        )}
                    </>
                )}

                {pageNumbers.map(page => (
                    <BSPagination.Item 
                        key={page} 
                        active={page === currentPage}
                        onClick={() => onPageChange(page)}
                    >
                        {page}
                    </BSPagination.Item>
                ))}

                {pageNumbers[pageNumbers.length - 1] < totalPages && (
                    <>
                        {pageNumbers[pageNumbers.length - 1] < totalPages - 1 && (
                            <BSPagination.Ellipsis disabled />
                        )}
                        <BSPagination.Item onClick={() => onPageChange(totalPages)}>
                            {totalPages}
                        </BSPagination.Item>
                    </>
                )}

                <BSPagination.Next 
                    onClick={() => onPageChange(currentPage + 1)} 
                    disabled={currentPage === totalPages} 
                />
            </BSPagination>
        </div>
    );
};

export default Pagination;
