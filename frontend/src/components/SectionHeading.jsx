export default function SectionHeading({ eyebrow, title, children, align = 'left', action }) {
  const centered = align === 'center';
  return (
    <div
      className={`mb-8 flex flex-col gap-4 sm:mb-10 ${
        centered ? 'items-center text-center' : 'sm:flex-row sm:items-end sm:justify-between'
      }`}
    >
      <div className={centered ? 'max-w-2xl' : 'max-w-2xl'}>
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h2 className="text-display font-semibold text-ink-900">{title}</h2>
        {children && <p className="mt-3 text-ink-500">{children}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
