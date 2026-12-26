import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'

/** Slides up from the bottom on phones and opens as a centred window on larger screens. */
export default function Sheet({ labelledBy, onClose, children }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog.open) dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => event.target === ref.current && onClose()}
      className="menu-sheet m-auto mb-0 max-h-[88dvh] w-full max-w-none overflow-hidden rounded-t-[2rem] bg-surface p-0 text-ink shadow-2xl sm:mb-auto sm:max-w-md sm:rounded-[2rem]"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="absolute top-3 right-3 z-10 grid size-11 place-items-center rounded-full bg-surface text-ink shadow-card transition active:scale-90"
      >
        <X className="size-5" aria-hidden="true" />
      </button>
      <div className="max-h-[88dvh] overflow-y-auto overscroll-contain pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        {children}
      </div>
    </dialog>
  )
}
