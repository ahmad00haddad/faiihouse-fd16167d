import { useId, useState, type ElementType, type ReactNode } from "react";
import { useIsMobile } from "@/hooks/use-mobile";

/**
 * Collapsible on phones, always open from the md breakpoint up.
 * The content stays in the HTML, so crawlers and desktop see all of it.
 */
export default function Fold({
  title,
  children,
  as: Tag = "h3",
  className = "",
  titleClassName = "",
}: {
  title: ReactNode;
  children: ReactNode;
  as?: ElementType;
  className?: string;
  titleClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const isMobile = useIsMobile();
  const id = useId();

  return (
    <div className={`fold ${className}`} data-open={open}>
      <Tag className={titleClassName}>
        {isMobile ? (
          <button
            type="button"
            className="fold-head"
            aria-expanded={open}
            aria-controls={id}
            onClick={() => setOpen((v) => !v)}
          >
            {title}
          </button>
        ) : (
          <span className="fold-head">{title}</span>
        )}
      </Tag>
      <div id={id} className="fold-panel">
        <div className="fold-body">{children}</div>
      </div>
    </div>
  );
}
