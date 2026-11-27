import { gsap, SplitText, reducedMotion } from './motion';

export function initHero(): { play: () => void; destroy: () => void } | null {
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  if (!hero) return null;

  let played = false;
  const ctx = gsap.context(() => {}, hero);

  const play = () => {
    if (played) return;
    played = true;
    if (reducedMotion) {
      gsap.set(hero.querySelectorAll('[data-reveal]'), { opacity: 1 });
      return;
    }
    ctx.add(() => {
      const title = hero.querySelector('[data-hero-title]');
      if (title) {
        SplitText.create(title, {
          type: 'lines,words',
          linesClass: 'split-line',
          wordsClass: 'split-word',
          autoSplit: true,
          onSplit: (split) => gsap.from(split.words, { yPercent: 120, rotate: 6, stagger: 0.05, duration: 1.2, delay: 0.3 }),
        });
      }
      const tl = gsap.timeline({ defaults: { duration: 1.2 } });
      tl.fromTo(hero.querySelectorAll('[data-reveal]'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, stagger: 0.07 }, 0.5)
        .from('[data-hero-strip] > *', { yPercent: 100, stagger: 0.1, duration: 1.3, ease: 'expo.out' }, 0.7);
    });
  };

  return {
    play,
    destroy() {
      ctx.revert();
    },
  };
}
