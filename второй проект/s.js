// script.js — карусель, модальное окно, слайдер товаров и базовая доступность клавиатуры
document.addEventListener('DOMContentLoaded', () => {

  /* === Навигация (бургер-меню для мобильных) === */
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  navToggle?.addEventListener('click', () => {
    const shown = navLinks.classList.toggle('show');
    navToggle.setAttribute('aria-expanded', shown ? 'true' : 'false');
  });

  /* === Мега-меню === */
  document.querySelectorAll('.has-mega').forEach(item => {
    const btn = item.querySelector('.mega-toggle');
    const mega = item.querySelector('.mega');
    btn?.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      mega?.setAttribute('aria-hidden', expanded ? 'true' : 'false');
    });
  });

  /* === Модальное окно (подписка) === */
  const stickyTab = document.getElementById('stickyTab');
  const modal = document.getElementById('subscribeModal');
  const modalClose = document.getElementById('modalClose');
  const modalForm = document.getElementById('modalForm');

  function openModal() {
    if (!modal) return;
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    modal.querySelector('input')?.focus();
  }
  function closeModal() {
    if (!modal) return;
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  stickyTab?.addEventListener('click', openModal);
  modalClose?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  modalForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    closeModal();
    alert('Спасибо — вы подписались.');
  });

  setTimeout(() => {
    if (!sessionStorage.getItem('modalShown')) {
      openModal();
      sessionStorage.setItem('modalShown', '1');
    }
  }, 1500);

  /* === Hero-карусель === */
  const hero = document.getElementById('heroCarousel');
  if (hero) {
    const slides = [...hero.querySelectorAll('.slide')];
    const dotsWrap = document.getElementById('heroDots');
    let idx = 0, timer;

    function buildDots() {
      if (!dotsWrap) return;
      slides.forEach((s, i) => {
        const b = document.createElement('button');
        b.setAttribute('aria-label', 'Слайд ' + (i + 1));
        b.addEventListener('click', () => goto(i));
        dotsWrap.appendChild(b);
      });
      dotsWrap.children[0]?.classList.add('active');
    }

    function update() {
      slides.forEach((s, i) => {
        const active = i === idx;
        s.classList.toggle('active', active);
        s.setAttribute('aria-hidden', active ? 'false' : 'true');
        if (dotsWrap?.children[i]) dotsWrap.children[i].classList.toggle('active', active);
      });
    }

    function goto(i) {
      idx = (i + slides.length) % slides.length;
      update();
      resetTimer();
    }
    function next() { goto(idx + 1); }
    function prev() { goto(idx - 1); }

    hero.querySelectorAll('[data-action]').forEach(btn => {
      btn.addEventListener('click', () => btn.dataset.action === 'next' ? next() : prev());
    });

    function resetTimer() {
      clearInterval(timer);
      timer = setInterval(next, 6500);
    }

    buildDots();
    update();
    resetTimer();
  }

  /* === Product carousel (pcTrack) === */
  const pcTrack = document.getElementById('pcTrack');
  if (pcTrack) {
    const pcPrev = document.querySelector('.product-carousel .prev');
    const pcNext = document.querySelector('.product-carousel .next');
    const cards = [...pcTrack.children];
    let pcIndex = 0;
    const gap = 16;

    function visibleCount() {
      const wrap = pcTrack.parentElement.getBoundingClientRect().width;
      const cw = cards[0].getBoundingClientRect().width + gap;
      return Math.max(1, Math.floor(wrap / cw));
    }

    function show(i) {
      const vis = visibleCount();
      const max = Math.max(0, cards.length - vis);
      pcIndex = Math.max(0, Math.min(max, i));
      const shift = pcIndex * (cards[0].getBoundingClientRect().width + gap);
      pcTrack.style.transform = `translateX(${-shift}px)`;
    }

    pcPrev?.addEventListener('click', () => show(pcIndex - 1));
    pcNext?.addEventListener('click', () => show(pcIndex + 1));
    window.addEventListener('resize', () => show(pcIndex));
    setTimeout(() => show(0), 50);
  }

  /* === Ready-To-Gift carousel === */
  (function initGiftCarousel() {
    const track = document.getElementById('giftCarouselTrack');
    const prevBtn = document.getElementById('giftPrev');
    const nextBtn = document.getElementById('giftNext');
    const viewport = document.querySelector('.gift-carousel-viewport');
    if (!track || !prevBtn || !nextBtn || !viewport) return;

    const cards = Array.from(track.querySelectorAll('.gift-card'));
    const total = cards.length;
    const visible = 3;
    const gap = 20;

    track.style.transition = 'transform 0.6s ease';
    let index = 0;

    function getCardWidth() { return cards[0].offsetWidth + gap; }
    function maxIndex() { return Math.max(0, total - visible); }

    function update() {
      if (index < 0) index = 0;
      if (index > maxIndex()) index = maxIndex();
      const shift = index * getCardWidth();
      track.style.transform = `translateX(-${shift}px)`;
    }

    nextBtn.addEventListener('click', () => { index = Math.min(index + 1, maxIndex()); update(); });
    prevBtn.addEventListener('click', () => { index = Math.max(index - 1, 0); update(); });

    let auto = setInterval(() => { index = (index < maxIndex()) ? index + 1 : 0; update(); }, 4000);
    viewport.addEventListener('mouseenter', () => clearInterval(auto));
    viewport.addEventListener('mouseleave', () => {
      clearInterval(auto);
      auto = setInterval(() => { index = (index < maxIndex()) ? index + 1 : 0; update(); }, 4000);
    });
    window.addEventListener('resize', () => setTimeout(update, 60));
    update();
  })();

  /* === Collection carousel === */
  /* === Карусель для секции "Shop Our Bestsellers" === */
(function initBestsellerCarousel() {
  const track = document.getElementById('bestsellerCarouselTrack');
  const prevBtn = document.getElementById('bestsellerPrev');
  const nextBtn = document.getElementById('bestsellerNext');
  const viewport = document.querySelector('.bestseller-carousel-viewport');

  if (!track || !prevBtn || !nextBtn || !viewport) return;

  const cards = Array.from(track.querySelectorAll('.bestseller-card'));
  const total = cards.length;
  const visible = 3; // показываем 3 карточки за раз
  const gap = 20;

  let index = 0;

  function getCardWidth() {
    return cards[0].offsetWidth + gap;
  }

  function maxIndex() {
    return Math.max(0, total - visible);
  }

  function update() {
    if (index < 0) index = 0;
    if (index > maxIndex()) index = maxIndex();
    const shift = index * getCardWidth();
    track.style.transform = `translateX(-${shift}px)`;
  }

  // кнопки навигации
  nextBtn.addEventListener('click', () => {
    index = Math.min(index + 1, maxIndex());
    update();
  });

  prevBtn.addEventListener('click', () => {
    index = Math.max(index - 1, 0);
    update();
  });

  // автопрокрутка
  let auto = setInterval(() => {
    index = (index < maxIndex()) ? index + 1 : 0;
    update();
  }, 4000);

  viewport.addEventListener('mouseenter', () => clearInterval(auto));
  viewport.addEventListener('mouseleave', () => {
    clearInterval(auto);
    auto = setInterval(() => {
      index = (index < maxIndex()) ? index + 1 : 0;
      update();
    }, 4000);
  });

  // адаптив
  window.addEventListener('resize', () => {
    setTimeout(() => {
      if (index > maxIndex()) index = maxIndex();
      update();
    }, 60);
  });

  // старт
  update();
})();

  /* === Клик вне меню закрывает бургер === */
  document.addEventListener('click', (e) => {
    if (navLinks && navToggle && !navLinks.contains(e.target) && !navToggle.contains(e.target)) {
      navLinks.classList.remove('show');
      navToggle.setAttribute('aria-expanded', 'false');
    }
  });

});
