import * as React from 'react';

/**
 * Typed projection of the `auk-disclosure` DOM contract. The browser owns the open
 * state; `open` sets how it starts.
 */
export interface AukDisclosureProps extends Omit<React.DetailsHTMLAttributes<HTMLDetailsElement>, 'open'> {
  /** The question. Plain text: a heading inside a summary can lose its role. */
  question: string;
  /** Shows the answer from the start. */
  open?: boolean;
  children: React.ReactNode;
}

function cx(...values: Array<string | undefined>) {
  return values.filter(Boolean).join(' ');
}

/** One question that opens and closes, on native details and summary. */
export function AukDisclosure({ question, open, className, children, ...props }: AukDisclosureProps) {
  return (
    <details {...props} className={cx('auk-disclosure', className)} open={open}>
      <summary data-part="summary">{question}</summary>
      <div data-part="body">{children}</div>
    </details>
  );
}

/** Mirrors demo.html: a heading and three questions, one of them open. */
export function AukDisclosureDemo() {
  return (
    <div>
      <h2>Common questions</h2>
      <AukDisclosure question="Can I change my order?">
        <p>Yes, until it ships.</p>
      </AukDisclosure>
      <AukDisclosure question="How long does delivery take?" open>
        <p>Two to four working days for most addresses.</p>
      </AukDisclosure>
      <AukDisclosure question="Can I return something?">
        <p>Within 30 days, unused.</p>
      </AukDisclosure>
    </div>
  );
}
