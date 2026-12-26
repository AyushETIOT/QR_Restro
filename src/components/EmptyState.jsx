export default function EmptyState({ icon: Icon, title, message, actionLabel, onAction }) {
  return (
    <div className="mx-auto max-w-sm px-4 py-16 text-center">
      <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-soft text-on-soft">
        <Icon className="size-7" strokeWidth={1.7} aria-hidden="true" />
      </div>
      <h2 className="mt-5 font-display text-xl">{title}</h2>
      <p className="mt-2 text-muted text-pretty">{message}</p>
      {onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-6 min-h-11 rounded-full bg-primary px-5 font-semibold text-on-primary transition active:scale-[.98]"
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}
