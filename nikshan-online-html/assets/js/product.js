(() => {
  const $ = selector => document.querySelector(selector);
  const products = window.NIKSHAN.products;
  const bySku = window.NIKSHAN.bySku;
  const requested = new URLSearchParams(location.search).get('slug') ?? 'apple-iphone-18-pro';
  let product = Object.hasOwn(bySku, requested) ? bySku[requested] : null;
  const slug = product?.baseSlug ?? requested;
  const money = new Intl.NumberFormat('en-IN', {style: 'currency', currency: 'INR', maximumFractionDigits: 0});
  $('#pd-wishlist').addEventListener('click', () => {
    const list = $('#pd-saved-items');
    list.replaceChildren();
    const saved = savedSlugs().filter(key => Object.hasOwn(bySku, key)).map(key => bySku[key]);
    if (!saved.length) list.textContent = 'Your wishlist is empty.';
    for (const item of saved) {
      const link = document.createElement('a');
      link.href = 'product.html?slug=' + encodeURIComponent(item.slug);
      link.textContent = item.name;
      list.append(link);
    }
    $('#pd-saved-list').showModal();
  });
  const mobile = matchMedia('(max-width: 767px)');
  if (!product) {
    $('#product-missing').hidden = false;
    document.title = 'Product unavailable | Nikshan Online';
    return;
  }

  const categoryUrl = 'shop.html?category=' + encodeURIComponent(product.category);
  const detail = product.detail;
  const gallery = (detail?.gallery ?? [{src: product.image, label: product.name}]).map(photo => ({...photo}));
  const highlights = product.tagline.split('·').map(feature => feature.trim()).filter(Boolean);
  const put = (selector, value) => { $(selector).textContent = value; };
  document.title = product.name + ' | Nikshan Online';
  $('meta[name="description"]').content = product.name + ' — ' + product.tagline + '. ' + money.format(product.price) + ' at Nikshan.';
  $('#product-content').hidden = false;
  $('#pd-category').href = $('#pd-browse').href = categoryUrl;
  put('#pd-category', product.category);
  $('#pd-brand').href = 'shop.html?brand=' + encodeURIComponent(product.brand);
  const brandKey = product.brand.toLowerCase().replace(/'/g, '');
  const pngBrands = ['blueberrys', 'dell', 'hawkins', 'impex', 'jbl', 'marshall', 'midea', 'portronics', 'sujata', 'vu'];
  const brandLogo = new Image();
  brandLogo.alt = product.brand;
  brandLogo.addEventListener('error', () => put('#pd-brand', product.brand), {once: true});
  brandLogo.src = 'assets/images/brands/' + brandKey + (pngBrands.includes(brandKey) ? '.png' : '.svg');
  const brandName = document.createElement('span');
  brandName.className = 'pd-brand-name';
  brandName.textContent = product.brand;
  brandName.setAttribute('aria-hidden', 'true');
  $('#pd-brand').append(brandLogo, brandName);
  function showProductName() {
    put('#pd-name', product.name);
    put('#pd-deal-product', product.name);
  }
  showProductName();
  document.querySelectorAll('[data-rating]').forEach(el => el.textContent = product.rating.toFixed(1));
  document.querySelectorAll('[data-review-count]').forEach(el => el.textContent = product.reviews.toLocaleString('en-IN') + ' reviews');
  $('.pd-stars').style.setProperty('--score', (product.rating / 5 * 100) + '%');
  function showPrice() {
    put('#pd-price', money.format(product.price));
    const discounted = product.mrp > product.price;
    for (const selector of ['#pd-mrp', '#pd-savings', '#pd-price-off']) $(selector).hidden = !discounted;
    if (discounted) {
      put('#pd-mrp', money.format(product.mrp));
      put('#pd-savings', 'You save ' + money.format(product.mrp - product.price));
      put('#pd-price-off', '↓' + product.discount + '%');
      $('#pd-price-off').setAttribute('aria-label', product.discount + '% off');
    }
  }
  showPrice();
  for (const feature of highlights) {
    const li = document.createElement('li');
    li.textContent = feature;
    $('#pd-highlights').append(li);
  }
  if (detail) {
    $('#pd-feature-panel').hidden = $('#pd-source').hidden = false;
    $('#pd-source').href = detail.url;
    put('#pd-source', detail.source);
    for (const feature of detail.features) {
      const li = document.createElement('li');
      const icon = document.createElement('i');
      icon.dataset.lucide = feature.icon;
      const copy = document.createElement('div');
      const title = document.createElement('b');
      const value = document.createElement('span');
      title.textContent = feature.label;
      value.textContent = feature.value;
      if (product.options && feature.label === 'Storage & build') value.id = 'variant-build';
      copy.append(title, value);
      li.append(icon, copy);
      $('#pd-feature-rows').append(li);
    }
  }
  const specs = [['Brand', product.brand], ['Category', product.category], ...(detail?.specs ?? [['Features', highlights.join(' · ')]])];
  for (const [label, value] of specs) {
    const row = document.createElement('div');
    const term = document.createElement('dt');
    const detail = document.createElement('dd');
    if (product.options && label === 'Storage') detail.id = 'variant-spec-storage';
    term.textContent = label;
    detail.textContent = value;
    row.append(term, detail);
    $('#pd-specs').append(row);
  }

  const image = $('#pd-image');
  const thumbs = $('#pd-thumbs');
  const lightbox = $('#pd-lightbox');
  const largeThumbs = $('#pd-large-thumbs');
  const track = $('#pd-photo-track');
  let selectedPhoto = 0;
  let enlargedPhoto = 0;
  function markThumbnail(strip, index) {
    Array.from(strip.children).forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  }
  function fillThumbnails(strip, select) {
    strip.replaceChildren();
    strip.hidden = gallery.length < 2;
    if (strip.hidden) return;
    gallery.forEach((photo, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', 'Show ' + photo.label);
      const thumb = new Image();
      thumb.src = photo.src;
      thumb.alt = '';
      button.append(thumb);
      button.addEventListener('click', () => select(i));
      strip.append(button);
    });
  }
  function selectPhoto(index) {
    selectedPhoto = index;
    $('#pd-photo').disabled = false;
    const photo = gallery[mobile.matches ? 0 : index];
    image.alt = detail ? product.name + ' — ' + photo.label : product.name;
    image.src = photo.src;
    if (mobile.matches) track.scrollLeft = track.clientWidth * index;
    markThumbnail(thumbs, index);
  }
  function enlargePhoto(index) {
    enlargedPhoto = index;
    const photo = gallery[index];
    $('#pd-large-image').src = photo.src;
    $('#pd-large-image').alt = photo.label;
    markThumbnail(largeThumbs, index);
  }
  function openGallery(index) {
    fillThumbnails(largeThumbs, enlargePhoto);
    enlargePhoto(index);
    lightbox.showModal();
  }
  lightbox.addEventListener('keydown', event => {
    if (gallery.length < 2 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const step = event.key === 'ArrowRight' ? 1 : -1;
    enlargePhoto((enlargedPhoto + step + gallery.length) % gallery.length);
    largeThumbs.children[enlargedPhoto].focus();
  });
  function arrangeGallery() {
    const actions = $('.pd-tools');
    const variants = $('#pd-variants');
    // Move the existing controls so selections and event listeners survive a resize.
    if (mobile.matches) {
      $('.pd-stage').append(actions);
      $('.pd-gallery').after(variants);
      gallery.slice(1).forEach((photo, i) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'pd-swipe-photo';
        button.setAttribute('aria-label', 'Enlarge ' + photo.label);
        const img = new Image();
        img.src = photo.src;
        img.alt = photo.label;
        button.append(img);
        button.addEventListener('click', () => openGallery(i + 1));
        track.append(button);
      });
    } else {
      $('.pd-top-row').append(actions);
      $('.pd-pay-options').before(variants);
      track.querySelectorAll('.pd-swipe-photo').forEach(slide => slide.remove());
    }
    selectPhoto(selectedPhoto);
  }
  track.addEventListener('scroll', () => {
    if (!mobile.matches || !track.clientWidth) return;
    selectedPhoto = Math.max(0, Math.min(gallery.length - 1, Math.round(track.scrollLeft / track.clientWidth)));
    markThumbnail(thumbs, selectedPhoto);
  }, {passive: true});
  fillThumbnails(thumbs, selectPhoto);
  arrangeGallery();
  mobile.addEventListener('change', arrangeGallery);
  image.addEventListener('error', () => {
    if (gallery.length > 1 && image.getAttribute('src') === gallery[0].src) {
      if (mobile.matches) $('#pd-photo').disabled = true;
      else selectPhoto(1);
      return;
    }
    image.alt = 'Image unavailable for ' + product.name;
    $('#pd-photo').disabled = true;
  });
  $('#pd-photo').addEventListener('click', () => openGallery(mobile.matches ? 0 : selectedPhoto));

  $('#pd-add').dataset.add = slug;
  put('#order-name', product.name);
  put('#order-total', money.format(product.price));
  $('[data-action="buy-single"]').dataset.slug = slug;
  // Comparison estimates only. No lender approval or financing is initiated here.
  const suggestions = {
    'Mobiles & Gadgets': ['boat-type-c-cable', 'boat-stone-1350'],
    'Laptops & Accessories': ['boat-stone-1350', 'boat-bassheads-100'],
    'TV & Home Entertainment': ['marshall-emberton-iii', 'jbl-flip-7'],
    'Audio & Speakers': ['boat-type-c-cable', 'boat-bassheads-100'],
    'Personal Care': ['philips-hair-dryer', 'panasonic-hair-straightener'],
    'Kitchen Appliances': ['hawkins-futura-375', 'blueberrys-virgina-3l'],
    'Cookware': ['sujata-nutromatic-pb01', 'hawkins-futura-375'],
    'Home Appliances': ['sujata-espira-iron', 'dyson-big-ball']
  };
  const extras = (suggestions[product.category] || []).filter(id => id !== slug).map(id => bySku[id]);
  const selectedExtras = new Set();
  function purchasePrice() {
    return [...selectedExtras].reduce((sum, id) => sum + bySku[id].price, product.price);
  }
  for (const accessory of extras) {
    const row = document.createElement('label');
    row.className = 'pd-combo-row';
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.value = accessory.slug;
    const img = new Image();
    img.src = accessory.image;
    img.alt = '';
    img.loading = 'lazy';
    const name = document.createElement('span');
    name.textContent = accessory.name;
    const price = document.createElement('b');
    price.textContent = money.format(accessory.price);
    row.append(box, img, name, price);
    $('#combo-options').append(row);
    box.addEventListener('change', () => {
      if (box.checked) selectedExtras.add(accessory.slug);
      else selectedExtras.delete(accessory.slug);
      lowestMethod = showPlanPrices();
    });
  }
  $('#pd-combo').hidden = extras.length === 0;
  function updateCombo() {
    const count = selectedExtras.size + 1;
    put('#combo-name', product.name);
    $('#combo-photo').src = product.image;
    put('#combo-price', money.format(product.price));
    put('#combo-count', count + (count === 1 ? ' item selected' : ' items selected'));
    put('#combo-total', money.format(purchasePrice()));
    $('#pd-add').dataset.extras = [...selectedExtras].join(' ');
    $('#pd-add').setAttribute('aria-label', count === 1 ? 'Add to cart' : 'Add ' + count + ' items to cart');
  }

  const plans = {
    easy: {name: 'Easy EMI', apr: 15, terms: [6, 12, 18, 24]},
    zero: {name: 'No Cost EMI', apr: 0, terms: [3, 6, 12]}
  };
  function estimate(method, months) {
    const rate = plans[method].apr / 1200;
    const price = purchasePrice();
    const monthly = rate ? price * rate / (1 - Math.pow(1 + rate, -months)) : price / months;
    return {monthly, total: Math.round(monthly * months)};
  }
  function showPlanPrices() {
    updateCombo();
    const examples = Object.entries(plans).map(([method, plan]) => {
      const amount = estimate(method, plan.terms.at(-1)).monthly;
      put('#' + method + '-from', 'Est. ' + money.format(amount) + '/mo');
      return {method, amount};
    });
    const lowest = examples.reduce((a, b) => a.amount < b.amount ? a : b);
    put('#emi-lowest', 'Est. from ' + money.format(lowest.amount) + '/mo');
    put('#buy-price', money.format(purchasePrice()));
    return lowest.method;
  }
  let lowestMethod = showPlanPrices();

  const planner = $('#pd-planner');
  const method = $('#pd-method');
  const tenure = $('#pd-tenure');
  function renderEstimate() {
    const quote = estimate(method.value, Number(tenure.value));
    put('#pd-monthly', money.format(quote.monthly));
    put('#plan-price', money.format(purchasePrice()));
    put('#plan-interest', money.format(quote.total - purchasePrice()));
    put('#plan-total', money.format(quote.total));
    put('#pd-plan-note', method.value === 'easy'
      ? 'Example at 15% annual interest on a reducing balance. Lender fees and taxes are excluded.'
      : 'Example at 0% interest. Lender eligibility, fees and taxes must be confirmed.');
  }
  function chooseMethod() {
    const later = method.value === 'later';
    $('#pd-instalments').hidden = later;
    $('#pd-later').hidden = !later;
    if (later) return;
    const terms = plans[method.value].terms;
    tenure.replaceChildren(...terms.map(months => new Option(months + ' months', String(months))));
    tenure.value = String(terms[terms.length - 1]);
    renderEstimate();
  }
  function openPlanner(choice) {
    method.value = choice;
    chooseMethod();
    planner.showModal();
  }
  method.addEventListener('change', chooseMethod);
  tenure.addEventListener('change', renderEstimate);
  document.querySelectorAll('[data-plan]').forEach(button =>
    button.addEventListener('click', () => openPlanner(button.dataset.plan)));
  $('#pd-emi').addEventListener('click', () => openPlanner(lowestMethod));

  const placeOrder = $('[data-action="buy-single"]');
  function showOrder(payment) {
    const list = $('#order-extras');
    list.replaceChildren();
    for (const id of selectedExtras) {
      const item = document.createElement('li');
      item.textContent = bySku[id].name + ' · ' + money.format(bySku[id].price);
      list.append(item);
    }
    put('#order-count', selectedExtras.size + 1);
    placeOrder.dataset.extras = [...selectedExtras].join(' ');
    $('#order-plan').hidden = !payment;
    delete placeOrder.dataset.paymentPlan;
    if (payment) {
      const description = plans[payment.method].name + ' · ' + money.format(payment.monthly) + '/month × ' + payment.months + ' months (estimate)';
      put('#order-plan', description);
      placeOrder.dataset.paymentPlan = JSON.stringify(payment);
    }
    put('#order-total-label', payment ? 'Estimated repayment' : 'Total');
    put('#order-total', money.format(payment ? payment.total : purchasePrice()));
    $('#pd-order').showModal();
  }
  $('#pd-buy').addEventListener('click', () => showOrder(null));
  $('#pd-plan-continue').addEventListener('click', () => {
    const months = Number(tenure.value);
    planner.close();
    showOrder({method: method.value, months, ...estimate(method.value, months)});
  });

  const pinForm = $('#pd-pin-form');
  const pinInput = $('#pd-pin');
  function contactLink(topic, pin) {
    const message = 'Hello Nikshan, please confirm ' + topic + ' for ' + product.name +
      (pin ? ' at PIN ' + pin : '') + '.';
    return 'mailto:support@nikshanonline.com?subject=' + encodeURIComponent(product.name) +
      '&body=' + encodeURIComponent(message);
  }
  function displayPin(pin) {
    put('#pd-destination', pin ? 'Delivery to ' + pin : 'Delivery location');
    put('#pd-pin-toggle', pin ? 'Change PIN' : 'Set PIN code');
    pinInput.value = pin;
    $('#pd-pickup-contact').href = contactLink('store availability and pickup times', pin);
    $('#pd-delivery-contact').href = contactLink('delivery timing and setup options', pin);
    $('#pd-later-contact').href = contactLink('pay-later availability and repayment terms', pin);
  }
  const savedPin = readSaved('nikshan_delivery_pin', '');
  displayPin(/^[1-9][0-9]{5}$/.test(savedPin) ? savedPin : '');
  $('#pd-pin-toggle').addEventListener('click', () => {
    pinForm.hidden = !pinForm.hidden;
    $('#pd-pin-toggle').setAttribute('aria-expanded', String(!pinForm.hidden));
    if (!pinForm.hidden) pinInput.focus();
  });
  pinForm.addEventListener('submit', event => {
    event.preventDefault();
    displayPin(pinInput.value);
    persist('nikshan_delivery_pin', pinInput.value);
    pinForm.hidden = true;
    $('#pd-pin-toggle').setAttribute('aria-expanded', 'false');
    $('#pd-pin-toggle').focus();
  });
  const needsSetup = ['TV & Home Entertainment', 'Home Appliances'].includes(product.category);
  put('#pd-install-title', needsSetup ? 'Installation assistance' : 'Product setup');
  put('#pd-install-info', needsSetup
    ? 'Ask about technician availability, installation charges and appointment dates for your PIN.'
    : 'Contact our team for setup or first-use questions.');


  function readSaved(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  }
  function announce(message) {
    $('#pd-status').textContent = message;
  }
  function persist(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch { announce('Storage is unavailable on this device.'); return false; }
  }
  function savedSlugs() {
    const saved = readSaved('nikshan_wishlist', []);
    return Array.isArray(saved) ? saved : [];
  }
  function showSaved() {
    const saved = savedSlugs().includes(product.slug);
    $('#pd-save').setAttribute('aria-pressed', String(saved));
    put('#pd-save span', saved ? 'Saved to wishlist' : 'Save to wishlist');
  }
  showSaved();
  $('#pd-save').addEventListener('click', () => {
    const saved = new Set(savedSlugs());
    if (saved.has(product.slug)) saved.delete(product.slug); else saved.add(product.slug);
    if (persist('nikshan_wishlist', [...saved])) showSaved();
  });
  window.addEventListener('storage', event => { if (event.key === 'nikshan_wishlist' || !event.key) showSaved(); });

  const shareUrl = new URL('product.html', location.href);
  shareUrl.searchParams.set('slug', product.slug);
  $('#pd-share-url').value = shareUrl.href;
  $('#pd-share').addEventListener('click', async () => {
    if (navigator.share && location.protocol !== 'file:') {
      try { await navigator.share({title: product.name, url: shareUrl.href}); return; }
      catch (error) { if (error.name === 'AbortError') return; }
    }
    $('#pd-share-dialog').showModal();
    $('#pd-share-url').select();
  });
  $('#pd-copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(shareUrl.href);
      $('#pd-share-dialog').close();
      announce('Product link copied.');
    } catch {
      $('#pd-share-url').select();
      put('#pd-copy', 'Select and copy the link above');
    }
  });

  const reviewKey = 'nikshan_review_' + slug;
  const reviewForm = $('#pd-review-entry');
  if (detail) {
    $('#pd-attach').hidden = false;
    const verdict = document.createElement('span');
    verdict.className = 'pd-review-verdict';
    verdict.textContent = product.rating >= 4.5 ? 'Excellent' : 'Highly rated';
    $('.pd-score').append(verdict);
  }
  function showReview() {
    const review = readSaved(reviewKey, null);
    if (!review || typeof review.message !== 'string') return;
    $('#pd-written').replaceChildren();
    const title = document.createElement('b');
    title.textContent = 'Your review · ' + review.rating + '/5';
    const body = document.createElement('p');
    body.textContent = review.message;
    $('#pd-written').append(title, body);
    if (detail && typeof review.photo === 'string' && review.photo.startsWith('data:image/jpeg;base64,')) {
      const photo = new Image();
      photo.src = review.photo;
      photo.alt = 'Your review photo';
      $('#pd-written').append(photo);
    }
    reviewForm.elements.rating.value = review.rating;
    reviewForm.elements.message.value = review.message;
    put('#pd-write', 'Edit your review');
  }
  showReview();
  $('#pd-write').addEventListener('click', () => $('#pd-review-form').showModal());
  reviewForm.elements.message.addEventListener('input', () => reviewForm.elements.message.setCustomValidity(''));
  const photoInput = reviewForm.elements.photo;
  photoInput.addEventListener('change', () => photoInput.setCustomValidity(''));
  async function reviewPhoto(file) {
    const bitmap = await createImageBitmap(file);
    const ratio = Math.min(1, 800 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
    canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
    const context = canvas.getContext('2d');
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return canvas.toDataURL('image/jpeg', .76);
  }
  reviewForm.addEventListener('submit', async event => {
    event.preventDefault();
    const message = reviewForm.elements.message.value.trim();
    if (!message) {
      reviewForm.elements.message.setCustomValidity('Enter a review before saving.');
      reviewForm.elements.message.reportValidity();
      return;
    }
    const entry = {rating: Number(reviewForm.elements.rating.value), message};
    const file = photoInput.files[0];
    const submit = reviewForm.querySelector('button[type=submit], .pd-primary');
    if (submit.disabled) return;
    submit.disabled = true;
    try {
      if (detail && file) {
        if (file.size > 12 * 1024 * 1024) throw Error();
        entry.photo = await reviewPhoto(file);
      } else if (detail) {
        entry.photo = readSaved(reviewKey, null)?.photo;
      }
    } catch {
      photoInput.setCustomValidity('Choose a JPG, PNG or WebP photo smaller than 12 MB.');
      photoInput.reportValidity();
      return;
    } finally {
      submit.disabled = false;
    }
    if (persist(reviewKey, entry)) {
      photoInput.value = '';
      showReview();
      $('#pd-review-form').close();
      announce('Your review was saved on this device.');
    }
  });

  if (detail) {
    $('.pd-lower').classList.add('pd-featured-layout');
    $('#pd-tabs').hidden = $('#pd-review-editorial').hidden = false;
    $('#pd-showcase-img').src = gallery[1].src;
    $('#pd-showcase-img').alt = gallery[1].label;
    put('#pd-maker', product.brand);
    put('#pd-warranty-copy', 'Contact Nikshan to confirm ' + product.brand + ' warranty coverage, service arrangements and the documents needed for this model.');
    const tabs = [
      ['Showcase', 'pd-showcase'], ['Specifications', 'pd-spec-panel'],
      ['Warranty', 'pd-warranty-panel'], ['Manufacturer info', 'pd-maker-panel']
    ];
    function selectTab(selected) {
      tabs.forEach(([, id], i) => {
        const tab = $('#tab-' + id);
        tab.setAttribute('aria-selected', String(i === selected));
        tab.tabIndex = i === selected ? 0 : -1;
        $('#' + id).hidden = i !== selected;
      });
    }
    tabs.forEach(([name, id], i) => {
      const tab = document.createElement('button');
      tab.id = 'tab-' + id;
      tab.textContent = name;
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', id);
      const panel = $('#' + id);
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      panel.tabIndex = 0;
      tab.onclick = () => selectTab(i);
      tab.onkeydown = event => {
        const next = {ArrowRight: (i + 1) % tabs.length, ArrowLeft: (i + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1}[event.key];
        if (next === undefined) return;
        event.preventDefault();
        selectTab(next);
        $('#tab-' + tabs[next][1]).focus();
      };
      $('#pd-tabs').append(tab);
    });
    selectTab(0);
    const examples = {
      'apple-iphone-18-pro': [[5,'Camera and display','The camera detail is what I would compare first. The screen size feels like a good middle ground for photos and everyday use.'],[4,'Choosing storage','I would pick the larger capacity for shooting video regularly.']],
      'sony-bravia-75-4k': [[5,'Movie nights','The large screen is the main attraction for our living room. I would measure the wall and viewing distance before ordering.'],[4,'Getting set up','Having the inputs and mounting information together makes planning a TV setup easier.']],
      'apple-macbook-pro-14-m4': [[5,'A portable workspace','The 14-inch format suits working between a desk and a café. The display is the feature I value most.'],[4,'Storage for projects','For large video projects I would budget for an external drive alongside the 512 GB model.']],
      'boat-stone-1350': [[5,'Music around the house','The handle is handy for moving the speaker from one room to another.'],[4,'For a day out','I would check the playback time at my preferred volume before taking it out for the day.']]
    };
    for (const [rating, title, message] of examples[slug] ?? []) {
      const card = document.createElement('article');
      const score = document.createElement('span');
      score.textContent = rating + ' ★';
      score.setAttribute('aria-label', rating + ' out of 5 stars');
      const heading = document.createElement('strong');
      heading.textContent = title;
      const body = document.createElement('p');
      body.textContent = message;
      card.append(score, heading, body);
      $('#pd-review-samples').append(card);
    }
    gallery.forEach((photo, index) => {
      const button = document.createElement('button');
      const thumbnail = new Image();
      thumbnail.src = photo.src;
      thumbnail.alt = photo.label;
      thumbnail.loading = 'lazy';
      button.append(thumbnail);
      button.onclick = () => openGallery(index);
      $('#pd-review-photos').append(button);
    });

  }

  if (product.options) {
    const variants = Object.values(bySku).filter(item => item.baseSlug === slug);
    const picker = $('#pd-variants');
    picker.hidden = false;
    function updateVariant(next, updateUrl) {
      product = next;
      gallery[0] = {src: next.image, label: next.finish + ' front and back'};
      const firstThumb = thumbs.firstElementChild;
      firstThumb.firstElementChild.src = next.image;
      firstThumb.setAttribute('aria-label', 'Show ' + gallery[0].label);
      selectPhoto(0);
      const reviewThumb = $('#pd-review-photos img');
      reviewThumb.src = next.image;
      reviewThumb.alt = gallery[0].label;
      put('#pd-finish', next.finish);
      put('#pd-capacity', next.storage);
      put('#variant-spec-storage', next.storage);
      put('#variant-build', next.storage + ' storage in an aluminium unibody');
      showProductName();
      put('#order-name', next.name);
      document.title = next.name + ' | Nikshan Online';
      $('meta[name="description"]').content = next.name + ' — ' + money.format(next.price) + ' at Nikshan.';
      $('#pd-add').dataset.add = placeOrder.dataset.slug = next.slug;
      showPrice();
      lowestMethod = showPlanPrices();
      showSaved();
      displayPin(pinInput.value);
      shareUrl.searchParams.set('slug', next.slug);
      $('#pd-share-url').value = shareUrl.href;
      if (updateUrl && location.protocol !== 'file:') {
        const url = new URL(location.href);
        url.searchParams.set('slug', next.slug);
        history.replaceState(history.state, '', url);
      }
      picker.querySelectorAll('button').forEach(button => {
        button.setAttribute('aria-pressed', String(next[button.dataset.option] === button.value));
      });
    }
    function addOption(group, option, value, content) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.option = option;
      button.value = value;
      button.setAttribute('aria-label', option === 'finish' ? value : value + ', ' + money.format(product.options.storagePrices[value]));
      button.append(...content);
      button.onclick = () => {
        const finish = option === 'finish' ? value : product.finish;
        const storage = option === 'storage' ? value : product.storage;
        updateVariant(variants.find(item => item.finish === finish && item.storage === storage), true);
      };
      $(group).append(button);
    }
    for (const [finish, src] of Object.entries(product.options.finishes)) {
      const photo = new Image();
      photo.src = src;
      photo.alt = '';
      addOption('#finish-options', 'finish', finish, [photo, finish]);
    }
    for (const [capacity, price] of Object.entries(product.options.storagePrices)) {
      const label = document.createElement('strong');
      label.textContent = capacity;
      const cost = document.createElement('small');
      cost.textContent = money.format(price);
      addOption('#storage-options', 'storage', capacity, [label, cost]);
    }
    updateVariant(product, false);
  }


  const related = products.filter(item => item.category === product.category && item.slug !== slug)
    .sort((a, b) => b.reviews - a.reviews).slice(0, 4);
  $('#pd-related-section').hidden = !related.length;
  for (const item of related) {
    const link = document.createElement('a');
    link.href = 'product.html?slug=' + encodeURIComponent(item.slug);
    const img = document.createElement('img');
    img.loading = 'lazy';
    img.src = item.image;
    img.alt = '';
    const name = document.createElement('b');
    name.textContent = item.name;
    const price = document.createElement('span');
    price.textContent = money.format(item.price);
    link.append(img, name, price);
    $('#pd-related').append(link);
  }
})();
