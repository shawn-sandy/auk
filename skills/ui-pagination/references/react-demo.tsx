import * as React from 'react';

/** Typed projection of the `auk-pagination` DOM contract. */
export interface AukPaginationProps extends Omit<React.HTMLAttributes<HTMLElement>, 'aria-label' | 'children'> {
  /** Names the landmark. */
  'aria-label': string;
  /** The page being shown, counted from 1. */
  page: number;
  /** How many pages there are. One page or fewer renders nothing. */
  pageCount: number;
  /** The numbers to show, in order. A jump between two of them renders a gap. */
  pages: number[];
  hrefFor: (page: number) => string;
  previousLabel?: string;
  nextLabel?: string;
}

function cx(...values: Array<string | undefined>) {
  return values.filter(Boolean).join(' ');
}

/** Page numbers with previous and next. Which numbers to show is the caller's choice. */
export function AukPagination({
  page,
  pageCount,
  pages,
  hrefFor,
  previousLabel = 'Previous',
  nextLabel = 'Next',
  className,
  ...props
}: AukPaginationProps) {
  if (pageCount <= 1) return null;

  return (
    <nav {...props} className={cx('auk-pagination', className)}>
      {page > 1 && (
        <a data-part="previous" href={hrefFor(page - 1)} rel="prev">
          {previousLabel}
        </a>
      )}
      <ol data-part="list">
        {pages.map((number, index) => (
          <React.Fragment key={number}>
            {index > 0 && number - pages[index - 1] > 1 && <li data-part="gap">&#8230;</li>}
            <li>
              <a data-part="link" href={hrefFor(number)} aria-current={number === page ? 'page' : undefined}>
                {number}
              </a>
            </li>
          </React.Fragment>
        ))}
      </ol>
      {page < pageCount && (
        <a data-part="next" href={hrefFor(page + 1)} rel="next">
          {nextLabel}
        </a>
      )}
    </nav>
  );
}

/** Mirrors demo.html: a first page, a page in a long range, and a last page. */
export function AukPaginationDemo() {
  const hrefFor = (page: number) => `#${page}`;

  return (
    <div>
      <AukPagination aria-label="Article pages" page={1} pageCount={3} pages={[1, 2, 3]} hrefFor={hrefFor} />
      <AukPagination aria-label="Result pages" page={6} pageCount={20} pages={[1, 5, 6, 7, 20]} hrefFor={hrefFor} />
      <AukPagination aria-label="Archive pages" page={3} pageCount={3} pages={[1, 2, 3]} hrefFor={hrefFor} />
    </div>
  );
}
