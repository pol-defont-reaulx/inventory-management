import { ref, onMounted, onBeforeUnmount } from 'vue'

// Menu-button behaviour: toggle, close on Escape / Tab / outside click, arrow-key navigation.
export function useDropdown() {
  const isOpen = ref(false)
  const rootRef = ref(null)

  const items = () => [...(rootRef.value?.querySelectorAll('[role^="menuitem"]') || [])]
  const close = (returnFocus = false) => {
    isOpen.value = false
    if (returnFocus) rootRef.value?.querySelector('[aria-haspopup]')?.focus()
  }
  const toggle = () => { isOpen.value = !isOpen.value }

  const onKeydown = (e) => {
    if (!isOpen.value) return
    if (e.key === 'Escape') {
      e.stopPropagation()
      close(true)
    } else if (e.key === 'Tab') {
      close() // focus leaves the menu
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const list = items()
      if (!list.length) return
      e.preventDefault()
      const i = list.indexOf(document.activeElement)
      const next = e.key === 'ArrowDown' ? (i + 1) % list.length : (i <= 0 ? list.length - 1 : i - 1)
      list[next].focus()
    }
  }
  const onDocClick = (e) => {
    if (isOpen.value && !rootRef.value?.contains(e.target)) close()
  }

  onMounted(() => document.addEventListener('click', onDocClick))
  onBeforeUnmount(() => document.removeEventListener('click', onDocClick))

  return { isOpen, rootRef, toggle, close, onKeydown }
}
