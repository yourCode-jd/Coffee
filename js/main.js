import { initSmoothScroll } from './modules/smooth-scroll.js';
import { initNav } from './modules/nav.js';
import { initRibbons } from './modules/ribbon.js';
import { initHero } from './sections/hero.js';
import { initAbout } from './sections/about.js';
import { initMenu } from './sections/menu.js';
import { initWhy } from './sections/why.js';
import { initMoment } from './sections/moment.js';
import { initBranch } from './sections/branch.js';
import { initTestimonials } from './sections/testimonials.js';
import { initFaq } from './sections/faq.js';
import { initBlog } from './sections/blog.js';
import { initFooter } from './sections/footer.js';
import { ScrollTrigger } from './motion.js';

/* Above the fold first: scrolling, nav, ribbons and the hero intro. */
initSmoothScroll();
initNav();
initRibbons();
initHero();

/* Below-the-fold sections are set up one per task, yielding to the main
   thread in between, so startup is many short tasks instead of one long
   one (keeps the loader and input responsive on phones). They are set up
   in page order, then measured once more so pins and positions agree. */
const yieldToMain = () => (globalThis.scheduler?.yield
  ? globalThis.scheduler.yield()
  : new Promise((resolve) => setTimeout(resolve, 0)));

(async () => {
  for (const init of [initAbout, initMenu, initWhy, initMoment, initBranch, initTestimonials, initFaq, initBlog, initFooter]) {
    await yieldToMain();
    init();
  }
  ScrollTrigger.refresh();
})();
