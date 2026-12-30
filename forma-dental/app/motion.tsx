import { useEffect } from "react"
import "./motion.css"

// Keep the server-rendered page visible. Only decorate elements as they enter.
const accents = [
  ".meet .photo", ".story h2", ".rail .tile", ".sculpture",
  ".conversation img", ".conversation svg", ".portraits img",
  ".visit-sheet .sketch", ".studio-grid img", ".compare-image svg.paint",
  "#faq-title em", ".calendar-art", ".entrance img", ".big-brand"
].join(", ")

export default function Motion() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)")
    const elements = document.querySelectorAll(accents)
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting || preference.matches) continue
        observer.unobserve(entry.target)
        entry.target.classList.add("in-view")
      }
    })
    function refresh() {
      observer.disconnect()
      for (const element of elements) {
        if (preference.matches) element.classList.remove("in-view")
        else if (element.getBoundingClientRect().top >= window.innerHeight) observer.observe(element)
      }
    }
    refresh()
    preference.addEventListener("change", refresh)
    return () => {
      observer.disconnect()
      preference.removeEventListener("change", refresh)
      elements.forEach(element => element.classList.remove("in-view"))
    }
  }, [])
  return null
}
