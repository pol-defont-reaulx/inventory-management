import { ref, watch, onBeforeUnmount } from 'vue'

let uid = 0
// Open dialogs, topmost last; only the topmost reacts to Escape/Tab
const stack = []
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'

// Shared dialog a11y: Escape to close, focus moved in on open and restored on close, Tab trap.
// Bind `dialogRef` on the dialog element and `titleId` as its id/aria-labelledby target.
// `fallbackSelector` (optional function) names where focus should go if the trigger element was re-rendered away.
export function useModalA11y(close, fallbackSelector) {
  const dialogRef = ref(null)
  const titleId = `modal-title-${++uid}`
  let previouslyFocused = null

  const onKeydown = (e) => {
    const dialog = dialogRef.value
    if (!dialog || stack[stack.length - 1] !== titleId) return
    if (e.key === 'Escape') {
      e.stopPropagation()
      close()
      return
    }
    if (e.key !== 'Tab') return
    const items = [...dialog.querySelectorAll(FOCUSABLE)].filter(el => el.offsetParent !== null)
    if (items.length === 0) {
      e.preventDefault()
      dialog.focus()
      return
    }
    const first = items[0]
    const last = items[items.length - 1]
    if (e.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  const release = () => {
    document.removeEventListener('keydown', onKeydown)
    const i = stack.indexOf(titleId)
    if (i !== -1) stack.splice(i, 1)
    // The trigger may have been re-rendered away (e.g. Create PO -> View PO); fall back to the main region
    const target = previouslyFocused && document.contains(previouslyFocused)
      ? previouslyFocused
      : (fallbackSelector && document.querySelector(fallbackSelector())) || document.getElementById('main-content')
    target?.focus()
    previouslyFocused = null
  }

  // The dialog element mounts/unmounts with v-if, so its ref is the open/close signal.
  watch(dialogRef, (el, old) => {
    if (el && !old) {
      previouslyFocused = document.activeElement
      stack.push(titleId)
      document.addEventListener('keydown', onKeydown)
      const target = el.querySelector('input,select,textarea') || el.querySelector('.close-button') || el
      target.focus()
    } else if (!el && old) {
      release()
    }
  }, { flush: 'post' })

  onBeforeUnmount(() => { if (previouslyFocused || dialogRef.value) release() })

  return { dialogRef, titleId }
}
