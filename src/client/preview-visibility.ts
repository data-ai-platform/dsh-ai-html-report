// DSH caches inactive tabs under hidden ancestors. Scrolling a visible tab
// offscreen should not release its update guard, so measure layout, not intersection.
export function observePreviewVisibility(element: HTMLElement, onChange: (visible: boolean) => void) {
  const measure = () => onChange(element.clientWidth > 0 && element.clientHeight > 0);
  const observer = new ResizeObserver(measure);
  observer.observe(element);
  measure();
  return () => observer.disconnect();
}
