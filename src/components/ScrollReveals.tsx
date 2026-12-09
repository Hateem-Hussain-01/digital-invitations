"use client";

import { useEffect } from "react";

/**
 * Scroll reveals for `[data-reveal]` elements (landing page sections).
 *
 * Fail-visible by construction: the hidden state (`.di-reveal`) is added by
 * this effect only. If JS never runs, or the user prefers reduced motion,
 * no class is ever added and the content is simply visible. If
 * IntersectionObserver is missing, everything reveals at once. A fallback
 * timer reveals any element already in the viewport, in case the observer
 * never fires for it. Once a reveal finishes, both classes are removed so
 * the element's own transitions (e.g. .di-card hover) work exactly as
 * before.
 *
 * Stagger: `data-reveal-delay="120"` (ms) sets the transition delay.
 */
export default function ScrollReveals() {
  useEffect(() => {
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const els = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]"),
    );
    if (els.length === 0) return;

    const reveal = (el: HTMLElement) => {
      // Guarded by a data attribute (not the classes): the cleanup below
      // removes the classes after the transition, so the classes alone
      // cannot tell "already revealed" from "never revealed". Without
      // this guard a later scroll would re-hide and re-reveal the element.
      if (el.hasAttribute("data-revealed")) return;
      el.setAttribute("data-revealed", "true");
      el.classList.add("di-revealed");
      const delay = Number(el.dataset.revealDelay ?? 0);
      window.setTimeout(() => {
        el.classList.remove("di-reveal", "di-revealed");
        el.style.transitionDelay = "";
      }, delay + 700);
    };

    els.forEach((el) => {
      const delay = Number(el.dataset.revealDelay ?? 0);
      if (delay > 0) el.style.transitionDelay = `${delay}ms`;
      el.classList.add("di-reveal");
    });

    if (!("IntersectionObserver" in window)) {
      els.forEach(reveal);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          // Reveal when the element enters the viewport — or when it has
          // been scrolled PAST (top above the viewport). The second case
          // matters for elements the observer reports as leaving.
          if (
            entry.isIntersecting ||
            entry.boundingClientRect.top < 0
          ) {
            reveal(entry.target as HTMLElement);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    els.forEach((el) => io.observe(el));

    // A fast jump-scroll (scroll-to-bottom, anchor link, Page Down) can
    // pass a section without the observer ever reporting it as
    // intersecting: IntersectionObserver only fires on intersection
    // CHANGES, and a section that goes from "below the viewport" to
    // "above the viewport" was never intersecting at all, so no entry is
    // ever delivered for it. A passive scroll listener covers that case:
    // anything whose top edge has reached the viewport's bottom edge has
    // entered or been passed, so it reveals. (Throttled with rAF; the
    // list is ~22 elements.)
    let ticking = false;
    const checkPassed = () => {
      ticking = false;
      els.forEach((el) => {
        if (el.hasAttribute("data-revealed")) return;
        if (el.getBoundingClientRect().top < window.innerHeight) {
          reveal(el);
          io.unobserve(el);
        }
      });
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(checkPassed);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    checkPassed();

    // Safety net: anything already in view reveals even if the observer
    // never fires for it. Below-fold elements are left alone until scrolled
    // to, so they still get their entrance.
    const fallback = window.setTimeout(() => {
      els.forEach((el) => {
        if (el.hasAttribute("data-revealed")) return;
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) reveal(el);
      });
    }, 3000);

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(fallback);
    };
  }, []);

  return null;
}
