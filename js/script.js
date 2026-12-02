(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);

  // Announcement ticker duration & header height observer
  const barSection = $('#announcement-bar');
  const siteHeader = $('#site-header');
  const tickerTrack = $('#announcement-ticker .announcement-ticker__track');
  const syncAnnouncementBar = () => {
    if (barSection) {
      document.documentElement.style.setProperty('--announcement-bar-height', `${Math.round(barSection.clientHeight)}px`);
    }
    if (siteHeader) {
      document.documentElement.style.setProperty('--header-height', `${Math.round(siteHeader.clientHeight)}px`);
    }
    if (tickerTrack) {
      const speed = parseFloat(tickerTrack.getAttribute('data-speed')) || 50;
      const loopWidth = tickerTrack.scrollWidth / 2;
      if (loopWidth > 0) {
        tickerTrack.style.setProperty('--announcement-ticker-duration', `${(loopWidth / speed).toFixed(1)}s`);
      }
    }
  };
  syncAnnouncementBar();
  if (window.ResizeObserver) {
    const ro = new ResizeObserver(syncAnnouncementBar);
    if (tickerTrack) ro.observe(tickerTrack);
    if (barSection) ro.observe(barSection);
    if (siteHeader) ro.observe(siteHeader);
  }
  window.addEventListener('resize', syncAnnouncementBar);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncAnnouncementBar);
  }

  const toast = $('.toast');
  let t, count = 0;
  const say = m => { toast.textContent = m; toast.classList.add('show'); clearTimeout(t); t = setTimeout(() => toast.classList.remove('show'), 2200); };

  // Placeholder collection URLs — update these handles to match your real Shopify collections
  const COLLECTION_HANDLES = {
    clay: '/collections/clay',
    disco: '/collections/disco',
    egyptian: '/collections/egyptian',
    retro: '/collections/retro',
    sports: '/collections/sports',
    animals: '/collections/animals',
    denim: '/collections/denim',
    floralBags: '/collections/floral-bags',
    animalBags: '/collections/animal-bags'
  };

  // Navigation catalog (shared by desktop mega menu & mobile drill-down drawer)
  const NAV_DATA = {
    'shop-all': {
      title: 'Shop All',
      columns: [
        {
          heading: 'Shop',
          links: [
            { label: 'All Products', href: '/collections/all-products' },
            { label: 'Best Sellers', href: '/collections/best-sellers' },
            { label: 'Coin Rings', href: '/collections/coin-ring' },
            { label: 'Bracelets', href: '/collections/bracelets' },
            { label: 'Bag & Earring Sets', href: '/collections/bag-earring-sets' }
          ]
        },
        {
          heading: 'All Handmade Earrings',
          href: '/collections/teardrop-earrings',
          links: [
            { label: 'Clay Earrings', href: COLLECTION_HANDLES.clay },
            { label: 'Culture', href: '/collections/culture' },
            { label: 'Disco', href: COLLECTION_HANDLES.disco },
            { label: 'Egyptian', href: COLLECTION_HANDLES.egyptian },
            { label: 'Floral', href: '/collections/floral' },
            { label: 'Retro', href: COLLECTION_HANDLES.retro },
            { label: 'Sports', href: COLLECTION_HANDLES.sports },
            { label: 'Animals', href: COLLECTION_HANDLES.animals }
          ]
        },
        {
          heading: 'All Handmade Bags',
          href: '/collections/crossbody-bags',
          links: [
            { label: 'Denim Bags', href: COLLECTION_HANDLES.denim },
            { label: 'Floral Bags', href: COLLECTION_HANDLES.floralBags },
            { label: 'Animal Bags', href: COLLECTION_HANDLES.animalBags }
          ]
        },
        {
          heading: 'Holiday Specials',
          links: [
            { label: 'Christmas', href: '/collections/christmas' }
          ]
        }
      ],
      mobileTopLinks: [
        { label: 'All Products', href: '/collections/all-products' },
        { label: 'Best Sellers', href: '/collections/best-sellers' }
      ],
      products: [
        {
          name: 'Vintage Night Drive Teardrop Earrings',
          price: '$15.00',
          img: 'https://cdn.shopify.com/s/files/1/0718/5566/9317/files/woman-wearing-embroidered-earrings.png?v=1780229950&width=500',
          href: '/collections/teardrop-earrings',
          soldOut: false
        },
        {
          name: 'Midnight Merry Christmas Drop Earrings with Floral Beads',
          price: '$25.00',
          img: 'https://cdn.shopify.com/s/files/1/0718/5566/9317/files/christmas-earrings-worn-by-a-model.png?v=1794617649&width=500',
          href: '/collections/christmas',
          soldOut: false
        }
      ],
      footerLink: { label: 'Shop all products →', href: '/collections/all-products' }
    }
  };

  const renderLinks = links => links.map(l =>
    `<li><a href="${l.href}"><span>${l.label}</span></a></li>`
  ).join('');

  // Desktop Mega Menu
  const headerWrap = $('#site-header'), megaMenu = $('#mega-menu'), megaContent = $('#mega-menu-content'), backdrop = $('#menu-backdrop');
  const triggers = [...document.querySelectorAll('.nav__trigger')];
  let activeKey = null, closeTimer = null;

  const closeMegaMenu = () => {
    clearTimeout(closeTimer);
    activeKey = null;
    megaMenu.classList.remove('is-open');
    megaMenu.setAttribute('aria-hidden', 'true');
    backdrop.classList.remove('is-open');
    triggers.forEach(b => b.setAttribute('aria-expanded', 'false'));
  };

  const openMegaMenu = key => {
    clearTimeout(closeTimer);
    const data = NAV_DATA[key];
    if (!data) return;
    activeKey = key;
    triggers.forEach(b => b.setAttribute('aria-expanded', String(b.dataset.mega === key)));

    const availableProducts = (data.products || []).filter(p => !p.soldOut);
    const columnsHtml = data.columns.map(col => `
      <div>
        <h3 class="mega-menu__heading">${col.href ? `<a href="${col.href}">${col.heading}</a>` : col.heading}</h3>
        <ul class="mega-menu__links" role="list">${renderLinks(col.links)}</ul>
      </div>`).join('');

    const productsHtml = availableProducts.length ? `
      <div>
        <ul class="mega-menu__cards mega-menu__cards--2" role="list">
          ${availableProducts.map(p => `
            <li><a class="nav-material-card" href="${p.href}">
              <span class="nav-material-card__img"><img src="${p.img}" alt="${p.name}" loading="lazy"></span>
              <span class="nav-material-card__label">${p.name}</span>
              <span class="nav-material-card__price">${p.price}</span>
            </a></li>`).join('')}
        </ul>
      </div>` : '';

    const footerHtml = data.footerLink
      ? `<div class="mega-menu__footer"><a href="${data.footerLink.href}">${data.footerLink.label}</a></div>`
      : '';

    megaContent.className = 'mega-menu__inner mega-menu__inner--4col';
    megaContent.innerHTML = `${columnsHtml}${productsHtml}${footerHtml}`;

    megaMenu.classList.add('is-open');
    megaMenu.setAttribute('aria-hidden', 'false');
    backdrop.classList.add('is-open');
  };

  triggers.forEach(btn => {
    btn.addEventListener('mouseenter', () => openMegaMenu(btn.dataset.mega));
    btn.addEventListener('click', () => activeKey === btn.dataset.mega ? closeMegaMenu() : openMegaMenu(btn.dataset.mega));
  });
  headerWrap.addEventListener('mouseleave', () => { closeTimer = setTimeout(closeMegaMenu, 140); });
  headerWrap.addEventListener('mouseenter', () => clearTimeout(closeTimer));
  backdrop.addEventListener('click', closeMegaMenu);
  megaMenu.addEventListener('click', e => { if (e.target.closest('a')) closeMegaMenu(); });

  // Country/currency selector & header utility buttons
  const localeBtn = $('.locale-btn'), localeMenu = $('.locale-menu'), mobileLocale = $('#mobile-locale');
  const setLocale = label => {
    localeBtn.setAttribute('aria-label', `Country/region: ${label}`);
    localeMenu.querySelectorAll('[role="option"]').forEach(o => o.setAttribute('aria-selected', String(o.dataset.locale === label)));
    if (mobileLocale) mobileLocale.value = label;
    say(`Region set to ${label}`);
  };
  localeBtn.addEventListener('click', () => {
    const open = localeMenu.hidden;
    localeMenu.hidden = !open;
    localeBtn.setAttribute('aria-expanded', String(open));
  });
  localeMenu.addEventListener('click', e => {
    const opt = e.target.closest('[data-locale]');
    if (!opt) return;
    setLocale(opt.dataset.locale);
    localeMenu.hidden = true;
    localeBtn.setAttribute('aria-expanded', 'false');
  });
  if (mobileLocale) mobileLocale.addEventListener('change', () => setLocale(mobileLocale.value));
  document.addEventListener('click', e => {
    if (!e.target.closest('.locale-wrap') && !localeMenu.hidden) {
      localeMenu.hidden = true;
      localeBtn.setAttribute('aria-expanded', 'false');
    }
  });
  $('.account-btn').addEventListener('click', () => say('Account sign-in (demo only)'));
  $('.wishlist-btn').addEventListener('click', () => say('Saved items wishlist (demo only)'));

  // Mobile Multi-Level Drawer
  const drawer = $('#drawer'), menuBtn = $('.menu-btn'), drawerViews = $('.drawer-views'),
    subView = $('#drawer-submenu'), subContent = $('#drawer-sub-content'), backBtn = $('#drawer-back'), backLabel = $('#drawer-back-label');

  const showMainView = () => {
    drawerViews.classList.remove('in-sub');
    subView.setAttribute('aria-hidden', 'true');
  };

  const openSubmenu = key => {
    const data = NAV_DATA[key];
    if (!data) return;
    backLabel.textContent = data.title;
    const topLinksHtml = (data.mobileTopLinks || []).map(l =>
      `<li><a class="drawer-item" href="${l.href}" data-close><span>${l.label}</span></a></li>`
    ).join('');
    const groupsHtml = data.columns.slice(1).map(g => `
      <h4 class="drawer-sub-heading">${g.href ? `<a href="${g.href}" data-close>${g.heading}</a>` : g.heading}</h4>
      <ul class="drawer-menu" role="list">
        ${g.links.map(l => `<li><a class="drawer-item" href="${l.href}" data-close><span>${l.label}</span></a></li>`).join('')}
      </ul>`).join('');

    subContent.innerHTML = `
      <ul class="drawer-menu" role="list">${topLinksHtml}</ul>
      ${groupsHtml}`;
    drawerViews.classList.add('in-sub');
    subView.setAttribute('aria-hidden', 'false');
    subView.scrollTop = 0;
  };

  const setDrawer = o => {
    if (o) closeMegaMenu();
    drawer.classList.toggle('open', o);
    drawer.setAttribute('aria-hidden', String(!o));
    menuBtn.setAttribute('aria-expanded', String(o));
    document.body.style.overflow = o ? 'hidden' : '';
    if (o) { showMainView(); $('.close-btn').focus(); } else menuBtn.focus();
  };

  menuBtn.addEventListener('click', () => setDrawer(true));
  backBtn.addEventListener('click', showMainView);
  drawer.addEventListener('click', e => {
    const subBtn = e.target.closest('[data-submenu]');
    if (subBtn) { openSubmenu(subBtn.dataset.submenu); return; }
    if (e.target.closest('[data-close]')) setDrawer(false);
  });

  // Predictive Search Overlay
  const searchOverlay = $('#search-overlay'), searchInput = $('#search-input'), searchClear = $('#search-clear'),
    searchGrid = $('#search-products-grid'), searchHeading = $('#search-results-heading'), popularTags = $('#popular-search-tags');
  const EXTRA_SEARCH_PRODUCTS = [
    { h: 'new-zealand-1964-coin-ring', n: 'New Zealand One Florin Coin Ring \u2013 1964', m: 'Handcrafted Coin Ring', p: '$40.00', b: 'Popular', i1: 'https://cdn.shopify.com/s/files/1/0718/5566/9317/files/new-zealand-1964-coin-ring-worn-on-finger.png?v=1779932732&width=600', i2: 'https://cdn.shopify.com/s/files/1/0718/5566/9317/files/new-zealand-1964-coin-ring-in-jewelry-display-box.png?v=1779932855&width=600' },
    { h: 'new-zealand-half-crown-coin-ring-1950-handcrafted-silver-tone-band', n: 'New Zealand Half Crown Coin Ring \u2013 1950', m: 'Handcrafted Coin Ring', p: '$50.00', i1: 'https://cdn.shopify.com/s/files/1/0718/5566/9317/files/1950-nz-half-crown-coin-ring-on-hand.png?v=1779934340&width=600', i2: 'https://cdn.shopify.com/s/files/1/0718/5566/9317/files/1950-nz-half-crown-coin-ring-in-jewellery-box.png?v=1779934765&width=600' },
    { h: 'handcrafted-australian-copper-coin-ring', n: 'Handcrafted Australian Copper Coin Ring', m: 'Handcrafted Coin Ring', p: '$34.00', i1: 'https://cdn.shopify.com/s/files/1/0718/5566/9317/files/close-up-of-the-coin-ring-worn-on-a-hand.png?v=1791275904&width=600', i2: 'https://cdn.shopify.com/s/files/1/0718/5566/9317/files/coin-ring-on-a-walnut-wooden-display-box.png?v=1791275966&width=600' }
  ];

  const handleQuickAdd = b => {
    count++;
    $('.cart-count').textContent = count;
    $('.cart-btn').setAttribute('aria-label', `Bag, ${count} items`);
    b.textContent = 'Added \u2713';
    b.classList.add('done');
    setTimeout(() => { b.textContent = 'Quick Add'; b.classList.remove('done'); }, 1500);
    say('Added to bag');
  };

  let allProducts = [];
  const renderSearchCards = query => {
    const q = query.trim().toLowerCase();
    const stem = q.endsWith('s') && q.length > 3 ? q.slice(0, -1) : q;
    searchClear.hidden = !q;
    popularTags.querySelectorAll('.search-tag').forEach(t => {
      const tq = t.dataset.query.toLowerCase();
      t.classList.toggle('active', !!q && (tq === q || tq === stem));
    });
    const rx = q ? new RegExp(`\\b${stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i') : null;
    let matches = allProducts.slice(0, 8);
    if (q) {
      const exact = allProducts.filter(p => rx.test(`${p.n} ${p.m || ''}`));
      matches = exact.length ? exact : allProducts.filter(p => `${p.n} ${p.m || ''}`.toLowerCase().includes(stem));
    }
    searchHeading.textContent = q ? `Results for "${query.trim()}" (${matches.length})` : 'Trending Products';
    if (!matches.length) {
      searchGrid.innerHTML = `<p class="search-empty">No pieces matched "${query.trim()}". Try Earrings, Bags, Rings, Bracelets, or Christmas.</p>`;
      return;
    }
    searchGrid.innerHTML = matches.map(p => {
      const href = p.h ? `/products/${p.h}` : '#best-sellers';
      const img1 = p.i1 || `assets/placeholders/p${p.i}a.svg`;
      const img2 = p.i2 || `assets/placeholders/p${p.i}b.svg`;
      return `
      <article class="card search-card">
        <div class="imgs">
          ${p.b ? `<span class="card-badge">${p.b}</span>` : ''}
          <a href="${href}" data-close-search aria-label="${p.n}">
            <img src="${img1}" alt="${p.n}" loading="lazy" width="400" height="500">
            <img src="${img2}" alt="" loading="lazy" width="400" height="500">
          </a>
        </div>
        <div class="card-body">
          <div class="card-reviews" aria-label="5 out of 5 stars">
            <span class="card-stars" aria-hidden="true">\u2605\u2605\u2605\u2605\u2605</span>
          </div>
          <h3><a href="${href}" data-close-search>${p.n}</a></h3>
          <p class="price">${p.c ? `<span class="sale">${p.p}</span><s>${p.c}</s>` : p.p}</p>
          <button class="qa" type="button" aria-label="Quick add ${p.n}">Quick Add</button>
        </div>
      </article>`;
    }).join('');
  };

  let lastSearchOpener = null;
  const setSearchOpen = (open, opener = null, restoreFocus = false) => {
    if (open) { closeMegaMenu(); lastSearchOpener = opener || document.activeElement; }
    searchOverlay.classList.toggle('is-open', open);
    searchOverlay.setAttribute('aria-hidden', String(!open));
    document.querySelectorAll('[data-open-search]').forEach(b => b.setAttribute('aria-expanded', String(open)));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) {
      renderSearchCards(searchInput.value);
      setTimeout(() => searchInput.focus(), 40);
    } else if (restoreFocus && lastSearchOpener) {
      lastSearchOpener.focus();
    }
  };

  // Animated rotating placeholder inside header search bar
  const searchPillText = $('#search-pill-text');
  const searchPrompts = ['Search...', 'Search Earrings...', 'Search Rings...', 'Search Bracelets...', 'Search Bags...'];
  let promptIdx = 0;
  if (searchPillText && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setInterval(() => {
      if (searchOverlay.classList.contains('is-open')) return;
      searchPillText.classList.add('is-fading');
      setTimeout(() => {
        promptIdx = (promptIdx + 1) % searchPrompts.length;
        searchPillText.textContent = searchPrompts[promptIdx];
        searchPillText.classList.remove('is-fading');
      }, 240);
    }, 3200);
  }

  document.querySelectorAll('[data-open-search]').forEach(b => b.addEventListener('click', () => setSearchOpen(true, b)));
  searchOverlay.addEventListener('click', e => { if (e.target.closest('[data-close-search]')) setSearchOpen(false); });
  searchInput.addEventListener('input', () => renderSearchCards(searchInput.value));
  searchClear.addEventListener('click', () => { searchInput.value = ''; renderSearchCards(''); searchInput.focus(); });
  popularTags.addEventListener('click', e => {
    const tag = e.target.closest('[data-query]');
    if (!tag) return;
    searchInput.value = tag.dataset.query;
    renderSearchCards(searchInput.value);
    searchInput.focus();
  });
  searchGrid.addEventListener('click', e => {
    const b = e.target.closest('.qa');
    if (b) handleQuickAdd(b);
  });
  document.querySelectorAll('[data-search-dir]').forEach(b => b.addEventListener('click', () => {
    searchGrid.scrollBy({ left: b.dataset.searchDir * Math.max(searchGrid.clientWidth * 0.7, 260), behavior: 'smooth' });
  }));

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (searchOverlay.classList.contains('is-open')) setSearchOpen(false, null, true);
    else if (drawer.classList.contains('open')) setDrawer(false);
    else if (activeKey) closeMegaMenu();
  });

  // Product carousels (Best Sellers + New Arrivals)
  const buildProductCard = p => {
    const el = document.createElement('article');
    el.className = 'card';
    const img1 = p.i1 || `assets/placeholders/p${p.i}a.svg`;
    const img2 = p.i2 || `assets/placeholders/p${p.i}b.svg`;
    const href = p.h ? `/products/${p.h}` : '#best-sellers';
    el.innerHTML = `
      <div class="imgs">
        ${p.b ? `<span class="card-badge">${p.b}</span>` : ''}
        <a href="${href}" aria-label="${p.n}">
          <img src="${img1}" alt="${p.n}" loading="lazy" width="400" height="500">
          <img src="${img2}" alt="" loading="lazy" width="400" height="500">
        </a>
      </div>
      <div class="card-body">
        <div class="card-reviews" aria-label="5 out of 5 stars">
          <span class="card-stars" aria-hidden="true">★★★★★</span>
        </div>
        <h3><a href="${href}">${p.n}</a></h3>
        <p class="price">${p.c ? `<span class="sale">${p.p}</span><s>${p.c}</s>` : p.p}</p>
        <button class="qa" type="button" aria-label="Quick add ${p.n}">Quick Add</button>
      </div>`;
    return el;
  };

  const initProductCarousel = section => {
    const track = section.querySelector('.bs-track');
    if (!track || !track.dataset.products) return [];
    const items = JSON.parse(track.dataset.products);
    items.forEach(p => track.appendChild(buildProductCard(p)));

    const prev = section.querySelector('[data-bs-dir="-1"]');
    const next = section.querySelector('[data-bs-dir="1"]');
    const syncArrows = () => {
      if (!prev || !next) return;
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    };
    const slide = dir => {
      const card = track.querySelector('.card');
      const gap = parseFloat(getComputedStyle(track).gap) || 16;
      const step = card ? (card.offsetWidth + gap) * (window.innerWidth >= 1024 ? 2 : 1) : track.clientWidth * 0.75;
      track.scrollBy({ left: dir * step, behavior: 'smooth' });
    };

    section.querySelectorAll('[data-bs-dir]').forEach(b => b.addEventListener('click', () => slide(Number(b.dataset.bsDir))));
    track.addEventListener('scroll', syncArrows, { passive: true });
    track.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') slide(1);
      else if (e.key === 'ArrowLeft') slide(-1);
    });
    window.addEventListener('resize', syncArrows);
    syncArrows();

    track.addEventListener('click', e => {
      const b = e.target.closest('.qa');
      if (b) handleQuickAdd(b);
    });
    return items;
  };

  const collected = [];
  document.querySelectorAll('.bs-sec').forEach(sec => collected.push(...initProductCarousel(sec)));
  allProducts = [...collected, ...EXTRA_SEARCH_PRODUCTS];
  $('.cart-btn').addEventListener('click', () => say(count ? `${count} item(s) in bag` : 'Your bag is empty'));

  // Responsive hero campaign video (loads only desktop or mobile video per viewport)
  const desktopVideo = $('.hero-video--desktop'), mobileVideo = $('.hero-video--mobile');
  const heroMediaQuery = window.matchMedia('(min-width: 750px)');
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const syncHeroVideo = () => {
    if (!desktopVideo || !mobileVideo) return;
    const isDesktop = heroMediaQuery.matches;
    const active = isDesktop ? desktopVideo : mobileVideo;
    const inactive = isDesktop ? mobileVideo : desktopVideo;
    inactive.pause();
    if (!active.getAttribute('src') && active.dataset.src) {
      active.setAttribute('src', active.dataset.src);
    }
    if (reducedMotionQuery.matches) {
      active.pause();
    } else {
      active.play().catch(() => {});
    }
  };
  syncHeroVideo();
  if (heroMediaQuery.addEventListener) heroMediaQuery.addEventListener('change', syncHeroVideo);
  if (reducedMotionQuery.addEventListener) reducedMotionQuery.addEventListener('change', syncHeroVideo);

  // Customer Reviews slider
  const tpTrack = $('#tp-track');
  if (tpTrack) {
    const TP_REVIEWS = [
      {
        title: 'Handmade Earrings',
        body: 'Delighted with these handmade earrings. From the care in packaging to the thoughtful craftsmanship, they have a charm you don\u2019t find in mass-produced jewellery.',
        author: 'Leah'
      },
      {
        title: 'Vintage Night Drive Teardrop Earrings',
        body: 'Fast, easy transaction. Cute packaging and earrings are exactly as listed. Beautiful. Highly recommend.',
        author: 'Wendy'
      },
      {
        title: 'Retro Roller Skate Teardrop Earrings',
        body: 'Great service. Beautiful designs and well made. Love original work.',
        author: 'Tracey'
      },
      {
        title: 'One-of-a-Kind Crossbody Bag',
        body: 'Beautiful bag \u2014 bought it as a gift and my friend loved it. Handmade, well made and so nice to give something a bit different.',
        author: 'Claire'
      },
      {
        title: 'Lavender Bloom Crossbody Pouch',
        body: 'Gorgeous handmade pouch with delicate floral detail. Lightweight, practical and full of real personality.',
        author: 'Hannah'
      },
      {
        title: 'Handcrafted Coin Ring',
        body: 'The finish and detailing on my ring look even better in person. You can truly appreciate the care poured into every piece.',
        author: 'Sophie'
      },
      {
        title: 'Hand-Stitched Leather Cuff',
        body: 'Soft, beautifully stitched leather with so much character. I wear it almost every day and always get compliments.',
        author: 'Rachel'
      },
      {
        title: 'Embroidered Floral Drop Earrings',
        body: 'So lightweight and vibrant in colour! Every detail is neatly finished and the thoughtful packaging made it feel extra special.',
        author: 'Emily'
      },
      {
        title: 'Pink Sequin Clasp Bag & Earrings',
        body: 'Carried this set out for dinner and received endless compliments. Lovely artisan quality and quick dispatch.',
        author: 'Chloe'
      }
    ];

    const tpStarSvg = '<span class="tp-star" aria-hidden="true"><svg width="11" height="11" viewBox="0 0 24 24" fill="#fff"><path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z"/></svg></span>';
    const tpStarsHtml = `<div class="tp-stars" aria-label="5 out of 5 stars">${tpStarSvg.repeat(5)}</div>`;

    tpTrack.innerHTML = TP_REVIEWS.map(r => `
      <article class="tp-card">
        <div class="tp-card__top">${tpStarsHtml}</div>
        <h3 class="tp-card__title">${r.title}</h3>
        <p class="tp-card__body">${r.body}</p>
        <p class="tp-card__author">${r.author}</p>
      </article>`).join('');

    const tpPrev = $('[data-tp-dir="-1"]'), tpNext = $('[data-tp-dir="1"]');
    const syncTpArrows = () => {
      if (!tpPrev || !tpNext) return;
      tpPrev.disabled = tpTrack.scrollLeft <= 2;
      tpNext.disabled = tpTrack.scrollLeft + tpTrack.clientWidth >= tpTrack.scrollWidth - 2;
    };
    const slideTp = dir => {
      const card = tpTrack.querySelector('.tp-card');
      const gap = parseFloat(getComputedStyle(tpTrack).gap) || 16;
      const step = card ? card.offsetWidth + gap : tpTrack.clientWidth * 0.75;
      tpTrack.scrollBy({ left: dir * step, behavior: 'smooth' });
    };

    document.querySelectorAll('[data-tp-dir]').forEach(b => b.addEventListener('click', () => slideTp(Number(b.dataset.tpDir))));
    tpTrack.addEventListener('scroll', syncTpArrows, { passive: true });
    tpTrack.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') slideTp(1);
      else if (e.key === 'ArrowLeft') slideTp(-1);
    });

    // Smooth mouse drag-to-scroll on desktop
    let isDragging = false, startX = 0, startScroll = 0;
    tpTrack.addEventListener('mousedown', e => {
      if (e.button !== 0) return;
      isDragging = true;
      startX = e.pageX;
      startScroll = tpTrack.scrollLeft;
      tpTrack.classList.add('is-dragging');
    });
    window.addEventListener('mousemove', e => {
      if (!isDragging) return;
      tpTrack.scrollLeft = startScroll - (e.pageX - startX);
    });
    const endDrag = () => {
      if (!isDragging) return;
      isDragging = false;
      tpTrack.classList.remove('is-dragging');
    };
    window.addEventListener('mouseup', endDrag);
    tpTrack.addEventListener('mouseleave', endDrag);

    // Position desktop view with partial cards peeking on both left and right edges
    if (window.innerWidth >= 1024) {
      const firstCard = tpTrack.querySelector('.tp-card');
      if (firstCard) tpTrack.scrollLeft = Math.round(firstCard.offsetWidth * 0.85);
    }
    window.addEventListener('resize', syncTpArrows);
    syncTpArrows();
  }

  // Footer accordions (sync ARIA state for desktop expanded vs mobile collapsible), newsletter & back-to-top
  const ftAccBtns = [...document.querySelectorAll('.ft-acc__btn')];
  const ftMobileMq = window.matchMedia('(max-width: 749px)');
  const syncFooterAccordions = () => {
    const isMobile = ftMobileMq.matches;
    ftAccBtns.forEach(b => {
      const acc = b.closest('.ft-acc');
      if (isMobile) {
        b.setAttribute('aria-expanded', String(acc.classList.contains('open')));
        b.removeAttribute('aria-disabled');
      } else {
        b.setAttribute('aria-expanded', 'true');
        b.setAttribute('aria-disabled', 'true');
      }
    });
  };
  ftAccBtns.forEach(b => {
    b.addEventListener('click', () => {
      if (!ftMobileMq.matches) return;
      const acc = b.closest('.ft-acc');
      const open = !acc.classList.contains('open');
      acc.classList.toggle('open', open);
      b.setAttribute('aria-expanded', String(open));
    });
  });
  if (ftMobileMq.addEventListener) ftMobileMq.addEventListener('change', syncFooterAccordions);
  syncFooterAccordions();

  const ftForm = $('#ft-form'), ftEmail = $('#ft-email'), ftMsg = $('#ft-msg');
  if (ftForm && ftEmail && ftMsg) {
    ftForm.addEventListener('submit', e => {
      e.preventDefault();
      if (!ftEmail.value || !/^\S+@\S+\.\S+$/.test(ftEmail.value.trim())) {
        ftMsg.textContent = 'Please enter a valid email address.';
        ftEmail.focus();
        return;
      }
      ftMsg.textContent = 'Thanks, you\u2019re on the list.';
      ftForm.reset();
    });
  }

  const ftTop = $('#ft-top');
  if (ftTop) {
    const syncTopBtn = () => ftTop.classList.toggle('on', window.scrollY > 700);
    window.addEventListener('scroll', syncTopBtn, { passive: true });
    syncTopBtn();
    ftTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reducedMotionQuery.matches ? 'auto' : 'smooth' });
    });
  }
})();
