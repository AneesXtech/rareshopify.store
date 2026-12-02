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
  const getWish = () => { try { return new Set(JSON.parse(sessionStorage.getItem('rr_wish') || '[]')); } catch { return new Set(); } };
  const wishlist = getWish();
  const saveWish = () => { try { sessionStorage.setItem('rr_wish', JSON.stringify([...wishlist])); } catch {} };

  document.querySelectorAll('.account-btn, [data-open-account]').forEach(b => b.addEventListener('click', () => say('Account sign-in (demo only)')));
  document.querySelectorAll('.wishlist-btn, [data-open-wishlist]').forEach(b => b.addEventListener('click', () => say(wishlist.size ? `Saved items in wishlist (${wishlist.size})` : 'Your wishlist is empty')));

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

  let lockedScrollY = 0;
  let isScrollLocked = false;
  const syncScrollLock = () => {
    const cartOpen = cartDrawer && cartDrawer.classList.contains('is-open');
    const shouldLock = drawer.classList.contains('open') || searchOverlay.classList.contains('is-open') || cartOpen;
    if (shouldLock && !isScrollLocked) {
      const sbw = Math.max(0, window.innerWidth - document.documentElement.clientWidth);
      lockedScrollY = window.scrollY || window.pageYOffset || 0;
      isScrollLocked = true;
      document.documentElement.classList.add('is-scroll-locked');
      document.body.style.top = `-${lockedScrollY}px`;
      if (sbw) document.body.style.paddingRight = `${sbw}px`;
    } else if (!shouldLock && isScrollLocked) {
      isScrollLocked = false;
      document.documentElement.style.scrollBehavior = 'auto';
      document.documentElement.classList.remove('is-scroll-locked');
      document.body.style.top = '';
      document.body.style.paddingRight = '';
      window.scrollTo(0, lockedScrollY);
      document.documentElement.style.scrollBehavior = '';
    }
  };

  const setDrawer = (o, restoreFocus = true) => {
    if (o) closeMegaMenu();
    drawer.classList.toggle('open', o);
    drawer.setAttribute('aria-hidden', String(!o));
    menuBtn.setAttribute('aria-expanded', String(o));
    syncScrollLock();
    if (o) { showMainView(); $('.close-btn').focus(); }
    else if (restoreFocus) menuBtn.focus();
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

  const cartDrawer = $('#cart-drawer'), cartItemsEl = $('#cart-items'), cartEmptyEl = $('#cart-empty'),
    cartShipEl = $('#cart-ship'), cartShipText = $('#cart-ship-text'), cartShipFill = $('#cart-ship-fill'),
    cartShipBar = $('#cart-ship-bar'), cartLiveEl = $('#cart-live'),
    cartSavingsEl = $('#cart-savings'), cartSavingsText = $('#cart-savings-text'),
    cartRecEl = $('#cart-rec'), cartRecGrid = $('#cart-rec-grid'),
    cartAddonsEl = $('#cart-addons'), cartNoteInput = $('#cart-order-note'),
    cartFootEl = $('#cart-foot'), cartCountEl = $('#cart-drawer-count'), cartSubtotalEl = $('#cart-subtotal'),
    cartDiscountRow = $('#cart-discount-row'), cartDiscountLabel = $('#cart-discount-label'),
    cartDiscountVal = $('#cart-discount-val'), cartTotalEl = $('#cart-total'), cartCheckoutBtn = $('#cart-checkout-btn'),
    cartBtn = $('.cart-btn');
  const announceCart = msg => { if (cartLiveEl) cartLiveEl.textContent = msg; };

  const FREE_SHIPPING_OFFER = { active: true, shippingThreshold: 50 };
  const parsePrice = p => parseFloat(String(p || '0').replace(/[^0-9.]/g, '')) || 0;
  const formatMoney = n => `$${Math.max(0, n).toFixed(2)}`;
  const saveBag = () => {
    try {
      sessionStorage.setItem('rr_bag', JSON.stringify(cartItems));
      sessionStorage.setItem('rr_bag_note', cartNoteInput?.value || '');
    } catch {}
  };
  const loadBag = () => { try { return JSON.parse(sessionStorage.getItem('rr_bag') || '[]') || []; } catch { return []; } };
  let cartItems = loadBag();
  try {
    if (cartNoteInput) cartNoteInput.value = sessionStorage.getItem('rr_bag_note') || '';
  } catch {}
  let lastCartOpener = null;

  const setCartOpen = (open, opener = null, restoreFocus = false) => {
    if (!cartDrawer) return;
    if (open) {
      closeMegaMenu();
      if (drawer.classList.contains('open')) setDrawer(false, false);
      if (searchOverlay.classList.contains('is-open')) setSearchOpen(false, null, false);
      lastCartOpener = opener || document.activeElement;
      renderCartDrawer();
    }
    cartDrawer.classList.toggle('is-open', open);
    cartDrawer.setAttribute('aria-hidden', String(!open));
    if (cartBtn) cartBtn.setAttribute('aria-expanded', String(open));
    syncScrollLock();
    if (open) {
      setTimeout(() => $('.cart-drawer__close')?.focus(), 40);
    } else if (restoreFocus && lastCartOpener) {
      lastCartOpener.focus();
    }
  };

  const syncHeaderBagBadge = () => {
    count = cartItems.reduce((sum, item) => sum + item.qty, 0);
    $('.cart-count').textContent = count;
    if (cartBtn) cartBtn.setAttribute('aria-label', `Cart, ${count} ${count === 1 ? 'item' : 'items'}`);
  };

  const calcBagTotals = () => {
    const itemsSubtotal = cartItems.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
    // Announcement bar promo: Buy 2 earrings, get 1 free
    const earringPrices = [];
    cartItems.forEach(item => {
      if (/\bearring/i.test(`${item.n} ${item.v}`)) {
        for (let i = 0; i < item.qty; i++) earringPrices.push(item.unitPrice);
      }
    });
    earringPrices.sort((a, b) => a - b);
    const freeEarrings = Math.floor(earringPrices.length / 3);
    const discount = earringPrices.slice(0, freeEarrings).reduce((s, x) => s + x, 0);
    return { itemsSubtotal, subtotal: itemsSubtotal, discount, finalTotal: Math.max(0, itemsSubtotal - discount) };
  };

  const getCartRecommendations = () => {
    const inBag = new Set(cartItems.map(i => i.h || i.n));
    const hasEarrings = cartItems.some(i => /\bearring/i.test(i.n));
    const hasBag = cartItems.some(i => /\bbag|pouch/i.test(i.n));
    const pool = allProducts.filter(p => !inBag.has(p.h || p.n));
    const picks = [];
    if (hasEarrings && !hasBag) {
      const bagPick = pool.find(p => /\bbag/i.test(p.n));
      if (bagPick) picks.push(bagPick);
    }
    if (hasBag && !hasEarrings) {
      const earPick = pool.find(p => /\bearring/i.test(p.n));
      if (earPick) picks.push(earPick);
    }
    const ringPick = pool.find(p => /\bring\b/i.test(p.n) && !picks.includes(p));
    if (ringPick) picks.push(ringPick);
    for (const p of pool) {
      if (picks.length >= 4) break;
      if (!picks.includes(p)) picks.push(p);
    }
    return picks.slice(0, 4);
  };

  const syncByoArrows = () => {
    const prev = $('[data-rec-dir="-1"]'), next = $('[data-rec-dir="1"]');
    if (!prev || !next || !cartRecGrid) return;
    prev.disabled = cartRecGrid.scrollLeft <= 2;
    next.disabled = cartRecGrid.scrollLeft + cartRecGrid.clientWidth >= cartRecGrid.scrollWidth - 2;
  };

  const renderCartDrawer = () => {
    syncHeaderBagBadge();
    if (!cartDrawer) return;
    const totalQty = count;
    cartCountEl.textContent = `${totalQty} ${totalQty === 1 ? 'item' : 'items'}`;
    const hasItems = cartItems.length > 0;
    cartEmptyEl.hidden = hasItems;
    cartItemsEl.hidden = !hasItems;
    cartAddonsEl.hidden = !hasItems;
    cartFootEl.hidden = !hasItems;

    const { itemsSubtotal, discount, finalTotal } = calcBagTotals();
    if (FREE_SHIPPING_OFFER.active && hasItems) {
      cartShipEl.hidden = false;
      const shipT = FREE_SHIPPING_OFFER.shippingThreshold;
      const away = Math.max(0, shipT - finalTotal);
      const pct = Math.min(100, Math.round((finalTotal / shipT) * 100));
      cartShipText.innerHTML = away > 0
        ? `You're <strong>${formatMoney(away)}</strong> away from free shipping!`
        : `You've unlocked <strong>FREE shipping!</strong>`;
      cartShipFill.style.width = `${pct}%`;
      cartShipBar.setAttribute('aria-valuenow', String(pct));
    } else {
      cartShipEl.hidden = true;
    }

    if (hasItems) {
      cartItemsEl.innerHTML = cartItems.map((item, idx) => `
        <li class="cart-item" data-idx="${idx}">
          <a class="cart-item__img" href="${item.h ? `/products/${item.h}` : '#best-sellers'}" data-close-cart>
            <img src="${item.img}" alt="${item.n}" width="72" height="90">
          </a>
          <div class="cart-item__info">
            <div class="cart-item__top">
              <a class="cart-item__title" href="${item.h ? `/products/${item.h}` : '#best-sellers'}" data-close-cart>${item.n}</a>
              <button class="cart-item__remove" type="button" data-cart-remove="${idx}" aria-label="Remove ${item.n}">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m2 0v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V6h12z"/></svg>
              </button>
            </div>
            <p class="cart-item__variant">${item.v}</p>
            <div class="cart-item__bottom">
              <div class="cart-qty" role="group" aria-label="Quantity for ${item.n}">
                <button type="button" data-cart-qty="${idx}" data-delta="-1" aria-label="Decrease quantity of ${item.n}">&minus;</button>
                <span>${item.qty}</span>
                <button type="button" data-cart-qty="${idx}" data-delta="1" aria-label="Increase quantity of ${item.n}">+</button>
              </div>
              <span class="cart-item__price">${formatMoney(item.unitPrice * item.qty)}</span>
            </div>
          </div>
        </li>`).join('');

      if (discount > 0) {
        cartSavingsEl.hidden = false;
        cartSavingsText.textContent = `You're saving ${formatMoney(discount)} with Buy 2 Get 1 Free Earrings`;
      } else {
        cartSavingsEl.hidden = true;
      }

      const recs = getCartRecommendations();
      if (recs.length) {
        cartRecEl.hidden = false;
        cartRecGrid.innerHTML = recs.map(p => `
          <div class="cart-byo__card">
            <a class="cart-byo__img" href="${p.h ? `/products/${p.h}` : '#best-sellers'}" data-close-cart>
              <img src="${p.i1}" alt="${p.n}" loading="lazy" width="160" height="200">
            </a>
            <div class="cart-byo__info">
              <a class="cart-byo__title" href="${p.h ? `/products/${p.h}` : '#best-sellers'}" data-close-cart>${p.n}</a>
              <p class="cart-byo__price">${p.p}</p>
              <span class="cart-byo__meta">${p.m || 'Handmade One-of-a-Kind'}</span>
              <button type="button" class="cart-byo__btn" data-rec-add="${p.h}" aria-label="Add ${p.n} to cart">Add to Cart</button>
            </div>
          </div>`).join('');
        cartRecGrid.scrollLeft = 0;
        setTimeout(syncByoArrows, 20);
      } else {
        cartRecEl.hidden = true;
      }

      cartSubtotalEl.textContent = formatMoney(itemsSubtotal);
      if (discount > 0) {
        cartDiscountRow.hidden = false;
        cartDiscountLabel.textContent = 'Buy 2 Get 1 Free (Earrings)';
        cartDiscountVal.textContent = `-${formatMoney(discount)}`;
      } else {
        cartDiscountRow.hidden = true;
      }
      cartTotalEl.textContent = formatMoney(finalTotal);
    } else {
      cartItemsEl.innerHTML = '';
      cartSavingsEl.hidden = true;
      cartRecEl.hidden = true;
    }
  };

  const addProductToCart = (product, openDrawerAfter = true, opener = null) => {
    if (!product) return;
    const key = product.h || product.n;
    const existing = cartItems.find(i => (i.h || i.n) === key);
    if (existing) {
      existing.qty += 1;
    } else {
      cartItems.push({
        h: product.h || '',
        n: product.n,
        v: product.m || 'Handmade One-of-a-Kind',
        unitPrice: parsePrice(product.p),
        img: product.i1 || `assets/placeholders/p${product.i}a.svg`,
        qty: 1,
        variantId: null
      });
    }
    saveBag();
    renderCartDrawer();
    if (openDrawerAfter) setCartOpen(true, opener);
  };

  const resolveProductFromBtn = b => {
    const handle = b.dataset.handle;
    if (handle) {
      const found = allProducts.find(p => p.h === handle);
      if (found) return found;
    }
    const card = b.closest('.card');
    if (!card) return null;
    return {
      h: handle || '',
      n: card.querySelector('h3')?.textContent?.trim() || 'Rare Rares Piece',
      m: 'Handmade One-of-a-Kind',
      p: card.querySelector('.price .sale')?.textContent || card.querySelector('.price')?.textContent || '$0.00',
      i1: card.querySelector('img')?.getAttribute('src') || ''
    };
  };

  const handleQuickAdd = b => {
    const product = resolveProductFromBtn(b);
    b.textContent = 'Added \u2713';
    b.classList.add('done');
    setTimeout(() => { b.textContent = 'Add to Cart'; b.classList.remove('done'); }, 1500);
    addProductToCart(product, true, b);
    announceCart(`${product?.n || 'Item'} added to cart`);
  };

  const renderCardInner = (p, linkAttr = '') => {
    const href = p.h ? `/products/${p.h}` : '#best-sellers';
    const img1 = p.i1 || `assets/placeholders/p${p.i}a.svg`;
    const img2 = p.i2 || `assets/placeholders/p${p.i}b.svg`;
    const wishKey = p.h || p.n;
    const saved = wishlist.has(wishKey);
    return `
      <div class="imgs">
        ${p.b ? `<span class="card-badge">${p.b}</span>` : ''}
        <button class="card-wish${saved ? ' is-saved' : ''}" type="button" data-wish="${wishKey}" aria-label="${saved ? 'Remove' : 'Save'} ${p.n} to wishlist" aria-pressed="${saved}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.4l-1.35-1.23C5.8 14.78 2.6 11.88 2.6 8.35 2.6 5.45 4.86 3.2 7.75 3.2c1.63 0 3.2.76 4.25 1.96C13.05 3.96 14.62 3.2 16.25 3.2c2.89 0 5.15 2.25 5.15 5.15 0 3.53-3.2 6.43-8.05 10.83L12 20.4z"/></svg>
        </button>
        <a href="${href}" ${linkAttr} aria-label="${p.n}">
          <img src="${img1}" alt="${p.n}" loading="lazy" width="400" height="500">
          <img src="${img2}" alt="" loading="lazy" width="400" height="500">
        </a>
      </div>
      <div class="card-body">
        <div class="card-reviews" aria-label="5 out of 5 stars">
          <span class="card-stars" aria-hidden="true">\u2605\u2605\u2605\u2605\u2605</span>
        </div>
        <h3><a href="${href}" ${linkAttr}>${p.n}</a></h3>
        <p class="price">${p.c ? `<span class="sale">${p.p}</span><s>${p.c}</s>` : p.p}</p>
        <button class="qa" type="button" data-handle="${p.h || ''}" aria-label="Add ${p.n} to cart">Add to Cart</button>
      </div>`;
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
    searchGrid.innerHTML = matches.map(p => `<article class="card search-card">${renderCardInner(p, 'data-close-search')}</article>`).join('');
  };

  let lastSearchOpener = null;
  const setSearchOpen = (open, opener = null, restoreFocus = false) => {
    if (open) {
      closeMegaMenu();
      if (drawer.classList.contains('open')) setDrawer(false, false);
      lastSearchOpener = opener || document.activeElement;
    }
    searchOverlay.classList.toggle('is-open', open);
    searchOverlay.setAttribute('aria-hidden', String(!open));
    document.querySelectorAll('[data-open-search]').forEach(b => b.setAttribute('aria-expanded', String(open)));
    syncScrollLock();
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
    if (e.key === 'Tab' && cartDrawer && cartDrawer.classList.contains('is-open')) {
      const focusable = [...cartDrawer.querySelectorAll('a[href]:not([hidden]), button:not([disabled]):not([hidden]), textarea:not([hidden]), input:not([hidden]), summary')].filter(el => el.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      return;
    }
    if (e.key !== 'Escape') return;
    if (cartDrawer && cartDrawer.classList.contains('is-open')) setCartOpen(false, null, true);
    else if (searchOverlay.classList.contains('is-open')) setSearchOpen(false, null, true);
    else if (drawer.classList.contains('open')) setDrawer(false);
    else if (activeKey) closeMegaMenu();
  });

  // Product carousels (Best Sellers + New Arrivals)
  const buildProductCard = p => {
    const el = document.createElement('article');
    el.className = 'card';
    el.innerHTML = renderCardInner(p);
    return el;
  };

  document.addEventListener('click', e => {
    const wBtn = e.target.closest('.card-wish');
    if (!wBtn) return;
    const key = wBtn.dataset.wish;
    if (!key) return;
    const saved = !wishlist.has(key);
    if (saved) wishlist.add(key); else wishlist.delete(key);
    saveWish();
    document.querySelectorAll('.card-wish').forEach(btn => {
      if (btn.dataset.wish === key) {
        btn.classList.toggle('is-saved', saved);
        btn.setAttribute('aria-pressed', String(saved));
      }
    });
    say(saved ? 'Saved to wishlist' : 'Removed from wishlist');
  });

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
  renderCartDrawer();

  if (cartBtn) cartBtn.addEventListener('click', () => setCartOpen(true, cartBtn));
  if (cartDrawer) {
    cartDrawer.addEventListener('click', e => {
      if (e.target.closest('[data-close-cart]')) { setCartOpen(false, null, true); return; }
      const qtyBtn = e.target.closest('[data-cart-qty]');
      if (qtyBtn) {
        const idx = Number(qtyBtn.dataset.cartQty), delta = Number(qtyBtn.dataset.delta);
        const item = cartItems[idx];
        if (!item) return;
        item.qty += delta;
        const name = item.n;
        if (item.qty <= 0) {
          cartItems.splice(idx, 1);
          announceCart(`${name} removed from cart`);
        } else {
          announceCart(`${name} quantity updated to ${item.qty}`);
        }
        saveBag();
        renderCartDrawer();
        return;
      }
      const remBtn = e.target.closest('[data-cart-remove]');
      if (remBtn) {
        const idx = Number(remBtn.dataset.cartRemove);
        const removed = cartItems.splice(idx, 1)[0];
        saveBag();
        renderCartDrawer();
        announceCart(`${removed?.n || 'Item'} removed from cart`);
        return;
      }
      const recBtn = e.target.closest('[data-rec-add]');
      if (recBtn) {
        const prod = allProducts.find(p => p.h === recBtn.dataset.recAdd);
        if (prod) {
          addProductToCart(prod, false);
          announceCart(`${prod.n} added to cart`);
          say('Added to cart');
        }
        return;
      }
      const arrowBtn = e.target.closest('[data-rec-dir]');
      if (arrowBtn && cartRecGrid) {
        const card = cartRecGrid.querySelector('.cart-byo__card');
        const step = card ? card.offsetWidth + 12 : cartRecGrid.clientWidth;
        cartRecGrid.scrollBy({ left: Number(arrowBtn.dataset.recDir) * step, behavior: 'smooth' });
      }
    });
    if (cartRecGrid) cartRecGrid.addEventListener('scroll', syncByoArrows, { passive: true });
    if (cartNoteInput) cartNoteInput.addEventListener('input', saveBag);
  }

  if (cartCheckoutBtn) {
    cartCheckoutBtn.addEventListener('click', async () => {
      if (!cartItems.length) return;
      const origHtml = cartCheckoutBtn.innerHTML;
      cartCheckoutBtn.disabled = true;
      cartCheckoutBtn.textContent = 'Opening Checkout...';
      const noteText = cartNoteInput?.value.trim() || '';
      const noteQs = noteText ? `?note=${encodeURIComponent(noteText)}` : '';
      try {
        const pairs = await Promise.all(cartItems.map(async item => {
          if (!item.h) return null;
          if (!item.variantId) {
            const ctrl = new AbortController();
            const timer = setTimeout(() => ctrl.abort(), 2500);
            try {
              const res = await fetch(`https://rarerares.com/products/${item.h}.json`, { signal: ctrl.signal });
              if (res.ok) {
                const data = await res.json();
                item.variantId = data?.product?.variants?.[0]?.id || null;
              }
            } finally {
              clearTimeout(timer);
            }
          }
          return item.variantId ? `${item.variantId}:${item.qty}` : null;
        }));
        const valid = pairs.filter(Boolean);
        window.location.href = valid.length
          ? `https://rarerares.com/cart/${valid.join(',')}${noteQs}`
          : `https://rarerares.com/checkout${noteQs}`;
      } catch {
        window.location.href = `https://rarerares.com/checkout${noteQs}`;
      } finally {
        cartCheckoutBtn.disabled = false;
        cartCheckoutBtn.innerHTML = origHtml;
      }
    });
  }

  // Responsive hero campaign video (loads active desktop or mobile video and retries autoplay)
  const desktopVideo = $('.hero-video--desktop'), mobileVideo = $('.hero-video--mobile');
  const heroMediaQuery = window.matchMedia('(min-width: 750px)');
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const tryPlayHeroVideo = video => {
    if (!video) return;
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.loop = true;
    if (video.paused) {
      const p = video.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }
  };
  const syncHeroVideo = () => {
    if (!desktopVideo || !mobileVideo) return;
    const isDesktop = heroMediaQuery.matches;
    const active = isDesktop ? desktopVideo : mobileVideo;
    const inactive = isDesktop ? mobileVideo : desktopVideo;
    inactive.pause();
    if (!active.currentSrc && !active.getAttribute('src') && active.dataset.src) {
      active.setAttribute('src', active.dataset.src);
      active.load();
    }
    tryPlayHeroVideo(active);
  };
  [desktopVideo, mobileVideo].forEach(video => {
    if (!video) return;
    ['loadeddata', 'canplay'].forEach(evt => {
      video.addEventListener(evt, () => {
        const isDesktop = heroMediaQuery.matches;
        if ((isDesktop && video === desktopVideo) || (!isDesktop && video === mobileVideo)) {
          tryPlayHeroVideo(video);
        }
      });
    });
  });
  const resumeHeroOnInteraction = () => {
    const active = heroMediaQuery.matches ? desktopVideo : mobileVideo;
    tryPlayHeroVideo(active);
  };
  window.addEventListener('touchstart', resumeHeroOnInteraction, { once: true, passive: true });
  window.addEventListener('pointerdown', resumeHeroOnInteraction, { once: true, passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') syncHeroVideo();
  });
  syncHeroVideo();
  if (heroMediaQuery.addEventListener) heroMediaQuery.addEventListener('change', syncHeroVideo);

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
