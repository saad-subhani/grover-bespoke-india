import { useEffect, type RefObject } from "react"
import gsap from "gsap"

type ParallaxTarget = {
  ref: RefObject<HTMLElement | null>
  start?: string
  end?: string
}

export function useParallax(
  sectionRef: RefObject<HTMLElement | null>,
  targets: ParallaxTarget[],
) {
  useEffect(() => {
    const section = sectionRef.current
    if (!section || !targets.length) return

    const ctx = gsap.context(() => {
      targets.forEach(({ ref: targetRef, start = "top bottom", end = "bottom top" }) => {
        const el = targetRef.current
        if (!el) return

        gsap.fromTo(
          el,
          {
            y: () => {
              const sectionH = section.offsetHeight
              const imgH = el.offsetHeight
              return sectionH - imgH
            },
          },
          {
            y: 0,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start,
              end,
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        )
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [sectionRef, targets])
}
