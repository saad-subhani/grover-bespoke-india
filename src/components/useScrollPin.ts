import { useEffect, type RefObject } from "react"
import gsap from "gsap"

type AnimationDef = {
  selector: string
  from?: gsap.TweenVars
  to?: gsap.TweenVars
}

type ScrollPinOptions = {
  start?: string
  end?: string | (() => string)
  pin?: boolean
  scrub?: number
  animations?: AnimationDef[]
  markers?: boolean
}

export function useScrollPin(
  ref: RefObject<HTMLElement | null>,
  options: ScrollPinOptions = {},
) {
  useEffect(() => {
    const el = ref.current
    if (!el) return

    const {
      start = "top top",
      end = "+=100vh",
      pin = true,
      scrub = 1,
      animations = [],
    } = options

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: el,
        start,
        end,
        pin,
        scrub,
        invalidateOnRefresh: true,
      },
    })

    animations.forEach(({ selector, from, to }) => {
      const targets = el.querySelectorAll(selector)
      if (!targets.length) return

      if (from && to) {
        tl.fromTo(targets, from, to, 0)
      } else if (to) {
        tl.to(targets, to, 0)
      }
    })

    return () => {
      tl.scrollTrigger?.kill()
      tl.kill()
    }
  }, [ref])
}
