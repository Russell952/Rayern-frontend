import { useEffect, useId, useRef, useState } from 'react'
import styles from './modal.module.css'

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

export default function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
}) {
  const dialogRef = useRef(null)
  const onCloseRef = useRef(onClose)
  const titleId = useId()
  const subtitleId = useId()
  const [mounted, setMounted] = useState(open)
  const [closing, setClosing] = useState(false)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMounted(true)
      setClosing(false)
      return undefined
    }

    if (!mounted) {
      return undefined
    }

    setClosing(true)
    const timer = window.setTimeout(() => {
      setMounted(false)
      setClosing(false)
    }, 160)

    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  useEffect(() => {
    if (!open) {
      return undefined
    }

    const dialog = dialogRef.current

    if (!dialog) {
      return undefined
    }

    const previousActiveElement = document.activeElement
    const previousOverflow = document.body.style.overflow
    const previousPaddingRight =
      document.body.style.paddingRight

    const focusTarget =
      dialog.querySelector(
        'input:not([disabled]), textarea:not([disabled]), select:not([disabled])',
      ) || dialog.querySelector(FOCUSABLE_SELECTOR)

    if (focusTarget) {
      focusTarget.focus()
    } else {
      dialog.focus()
    }

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCloseRef.current()
        return
      }

      if (event.key !== 'Tab') {
        return
      }

      const focusable = Array.from(
        dialog.querySelectorAll(FOCUSABLE_SELECTOR),
      )

      if (focusable.length === 0) {
        event.preventDefault()
        dialog.focus()
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (
        event.shiftKey &&
        (document.activeElement === first ||
          document.activeElement === dialog)
      ) {
        event.preventDefault()
        last.focus()
      } else if (
        !event.shiftKey &&
        (document.activeElement === last ||
          document.activeElement === dialog)
      ) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)

    // Locking body scroll removes the scrollbar, which
    // widens the viewport and shifts right-anchored UI
    // (e.g. the notification bell) by the scrollbar
    // width. Compensate with matching padding so the
    // layout stays put while the modal is open.
    const scrollbarWidth =
      window.innerWidth -
      document.documentElement.clientWidth

    document.body.style.overflow = 'hidden'

    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`
    }

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      document.body.style.paddingRight =
        previousPaddingRight

      if (previousActiveElement instanceof HTMLElement) {
        previousActiveElement.focus()
      }
    }
    // `mounted` is needed because the dialog node exists only after the
    // mount state flips; without it the effect runs too early and never
    // attaches focus, Tab trapping or Escape.
  }, [open, mounted])

  if (!mounted) {
    return null
  }

  return (
    <div
      className={styles.backdrop}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <div
        ref={dialogRef}
        className={`${styles.modal} ${closing ? styles.modalClosing : ''}`.trim()}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={subtitle ? subtitleId : undefined}
        tabIndex={-1}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className={styles.header}>
          <div>
            <p id={subtitleId}>{subtitle}</p>
            <h2 id={titleId}>{title}</h2>
          </div>

          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close modal"
          >
            ×
          </button>
        </div>

        <div className={styles.content}>
          {children}
        </div>

        {footer ? (
          <div className={styles.footer}>
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  )
}
