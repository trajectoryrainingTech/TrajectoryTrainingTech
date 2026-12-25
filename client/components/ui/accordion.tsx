import type { ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface AccordionItem {
  id: string;
  question: string;
  answer: ReactNode;
}

/**
 * Built on native <details>/<summary>.
 *  - Answer text stays in the DOM, so FAQPage structured data matches what renders.
 *  - Works without JavaScript, which matters on school networks and low-end devices.
 *  - `name` groups the items so only one panel is open at a time in modern browsers.
 */
export function Accordion({
  items,
  exclusive = true,
  defaultOpenId,
  className,
}: {
  items: AccordionItem[];
  exclusive?: boolean;
  defaultOpenId?: string;
  className?: string;
}) {
  return (
    <div className={cn('divide-y divide-navy/10 border-y border-navy/10', className)}>
      {items.map((item, index) => (
        <details
          key={item.id}
          name={exclusive ? 'trajectory-accordion' : undefined}
          open={defaultOpenId === item.id || (defaultOpenId === undefined && index === 0)}
          className="group"
        >
          <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-left [&::-webkit-details-marker]:hidden">
            <span className="text-base font-medium text-navy">{item.question}</span>
            <ChevronDown
              aria-hidden="true"
              strokeWidth={1.75}
              className="mt-0.5 h-4 w-4 shrink-0 text-muted transition-transform duration-200 group-open:rotate-180"
            />
          </summary>
          <div className="max-w-prose pb-6 pr-8 text-sm leading-relaxed text-muted">
            {item.answer}
          </div>
        </details>
      ))}
    </div>
  );
}
