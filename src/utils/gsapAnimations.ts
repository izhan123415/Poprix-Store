import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let registered = false;

export function ensureGsapRegistered(): void {
  if (!registered && typeof window !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
    registered = true;
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function revealOnScroll(
  targets: gsap.TweenTarget,
  trigger: Element | string | null,
  options: {
    y?: number;
    duration?: number;
    stagger?: number;
    start?: string;
    delay?: number;
  } = {}
): void {
  if (!trigger || prefersReducedMotion()) return;
  ensureGsapRegistered();
  gsap.fromTo(
    targets,
    {
      opacity: 0,
      y: options.y ?? 26,
    },
    {
      opacity: 1,
      y: 0,
      duration: options.duration ?? 0.72,
      stagger: options.stagger ?? 0.08,
      delay: options.delay ?? 0,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger,
        start: options.start ?? 'top 86%',
        once: true,
      },
    }
  );
}
