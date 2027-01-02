import * as React from 'react';

/** One page above the current one. */
export interface AukBreadcrumb {
  label: string;
  href: string;
}

/** Typed projection of the `auk-breadcrumbs` DOM contract. */
export interface AukBreadcrumbsProps extends Omit<React.HTMLAttributes<HTMLElement>, 'aria-label' | 'children'> {
  /** Names the landmark. */
  'aria-label': string;
  /** The pages above this one, from the top. */
  trail: AukBreadcrumb[];
  /** This page's name. Text, not a link. */
  current: string;
}

function cx(...values: Array<string | undefined>) {
  return values.filter(Boolean).join(' ');
}

/** A trail of links that ends at the current page. */
export function AukBreadcrumbs({ trail, current, className, ...props }: AukBreadcrumbsProps) {
  return (
    <nav {...props} className={cx('auk-breadcrumbs', className)}>
      <ol data-part="list">
        {trail.map(({ label, href }) => (
          <li data-part="item" key={href}>
            <a data-part="link" href={href}>
              {label}
            </a>
          </li>
        ))}
        <li data-part="item">
          <span data-part="current" aria-current="page">
            {current}
          </span>
        </li>
      </ol>
    </nav>
  );
}

/** Mirrors the first example in demo.html. */
export function AukBreadcrumbsDemo() {
  return (
    <AukBreadcrumbs
      aria-label="Breadcrumb"
      trail={[
        { label: 'Home', href: '#home' },
        { label: 'Guides', href: '#guides' },
      ]}
      current="Planting a hedge"
    />
  );
}
