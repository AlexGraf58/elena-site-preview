(function () {
  'use strict';

  // --- Единый блок контактов Елены Анатольевны Охлопковой ---
  const SITE_CONTACTS = {
    phone: '',     // не указан — оставлен пустым
    email: 'elenaanatolyevnao@yandex.ru',
    telegram: 'https://t.me/sazon64',
    max: 'https://max.ru/u/f9LHodD0cOKpuFtyerIHIxgz0vl0cS1lcH1gQPmWWJzSRrhzETxFIwKu9Do',
  };

  document.querySelectorAll('[data-contacts-slot]').forEach((slot) => {
    const items = [];
    if (SITE_CONTACTS.phone) {
      const cleanTel = SITE_CONTACTS.phone.replace(/[^\d+]/g, '');
      items.push(`<a href="tel:${escapeHtml(cleanTel)}">${escapeHtml(SITE_CONTACTS.phone)}</a>`);
    }
    if (SITE_CONTACTS.email) {
      items.push(`<a href="mailto:${escapeHtml(SITE_CONTACTS.email)}">${escapeHtml(SITE_CONTACTS.email)}</a>`);
    }
    if (SITE_CONTACTS.telegram) {
      items.push(`<a href="${escapeHtml(SITE_CONTACTS.telegram)}" target="_blank" rel="noopener">Telegram</a>`);
    }
    if (SITE_CONTACTS.max) {
      items.push(`<a href="${escapeHtml(SITE_CONTACTS.max)}" target="_blank" rel="noopener">MAX</a>`);
    }
    if (items.length) slot.innerHTML = items.join(' · ');
  });

  // --- Мобильное меню ---
  const menuBtn = document.querySelector('[data-menu-btn]');
  const mobileNav = document.querySelector('[data-mobile-nav]');
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    mobileNav.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        mobileNav.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // --- Нативные модальные диалоги с light-dismiss fallback (Modern Web Guidance) ---
  document.querySelectorAll('dialog').forEach((dialog) => {
    dialog.addEventListener('close', () => {
      dialog.querySelectorAll('video').forEach((v) => v.pause());
    });
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dialog.addEventListener('click', (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const inside = (
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width
        );
        if (!inside) dialog.close();
      });
    }
  });

  document.querySelectorAll('[data-open-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dlg = document.getElementById(btn.dataset.openDialog);
      if (dlg && typeof dlg.showModal === 'function') {
        dlg.showModal();
        const vid = dlg.querySelector('video');
        if (vid) vid.play().catch(() => {});
      }
    });
  });

  document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dlg = btn.closest('dialog');
      if (dlg) dlg.close();
    });
  });

  // --- Просмотр дипломов в крупном окне ---
  const docDialog = document.getElementById('doc-dialog');
  const docDialogTitle = document.getElementById('doc-dialog-title');
  const docDialogImg = document.getElementById('doc-dialog-img');
  const docDialogNote = document.getElementById('doc-dialog-note');
  if (docDialog && docDialogImg) {
    document.querySelectorAll('[data-doc-src]').forEach((card) => {
      card.addEventListener('click', () => {
        docDialogImg.src = card.dataset.docSrc;
        docDialogImg.alt = card.dataset.docTitle || 'Документ об образовании';
        if (docDialogTitle) docDialogTitle.textContent = card.dataset.docTitle || 'Документ';
        if (docDialogNote) docDialogNote.textContent = card.dataset.docNote || '';
        docDialog.showModal();
      });
    });
  }

  // --- Синхронизация ARIA-валидации с :user-invalid (Modern Web Guidance) ---
  const linkError = (el, shown) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  };

  const supportsUserInvalid = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('selector(:user-invalid)');
  const flagged = new WeakSet();
  const dirty = new WeakMap();

  const syncFieldAria = (el) => {
    if (!el || !el.matches || !el.matches('input, select, textarea')) return;
    if (supportsUserInvalid) {
      const invalid = el.matches(':user-invalid');
      if (invalid) {
        el.setAttribute('aria-invalid', 'true');
        linkError(el, true);
        flagged.add(el);
      } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
        el.setAttribute('aria-invalid', 'false');
        linkError(el, false);
        flagged.delete(el);
      }
    } else if (el.checkValidity) {
      const valid = el.validity.valid;
      el.classList.toggle('user-invalid-fallback', !valid);
      el.setAttribute('aria-invalid', valid ? 'false' : 'true');
      linkError(el, !valid);
    }
  };

  document.querySelectorAll('form input, form select, form textarea').forEach((el) => {
    el.setAttribute('aria-invalid', 'false');
  });

  document.addEventListener('blur', (e) => {
    if (supportsUserInvalid) {
      syncFieldAria(e.target);
    } else if (e.target.checkValidity) {
      const st = dirty.get(e.target) || { i: false, b: false };
      st.b = true;
      dirty.set(e.target, st);
      if (st.i) syncFieldAria(e.target);
    }
  }, true);

  document.addEventListener('input', (e) => {
    if (supportsUserInvalid) {
      if (e.target.hasAttribute && e.target.hasAttribute('aria-invalid')) syncFieldAria(e.target);
    } else if (e.target.checkValidity) {
      const st = dirty.get(e.target) || { i: false, b: false };
      st.i = true;
      dirty.set(e.target, st);
      if (st.b) syncFieldAria(e.target);
    }
  });

  document.addEventListener('change', (e) => {
    syncFieldAria(e.target);
  }, true);

  document.addEventListener('invalid', (e) => {
    syncFieldAria(e.target);
  }, true);

  // --- Фильтр тем запросов ---
  const topicChips = document.querySelectorAll('[data-topic-filter]');
  const topicCards = document.querySelectorAll('[data-topic-card]');
  topicChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const filter = chip.dataset.topicFilter;
      topicChips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      topicCards.forEach((card) => {
        const show = filter === 'all' || card.dataset.topicCard === filter;
        card.hidden = !show;
      });
    });
  });

  // --- Калькулятор и форма записи (главная страница) ---
  const bookingSection = document.getElementById('booking');
  if (bookingSection) {
    const PRICES = {
      online: { 60: 4000, 90: 5000 },
      offline: { 60: 5000, 90: 6000 },
      pair: { 60: 6000, 90: 7000 },
    };
    const SLOTS = {
      online: {
        days: 'Пн, Ср, Пт',
        list: [
          ['Пн 11:00 МСК', '14:00 Омск'],
          ['Пн 13:00 МСК', '16:00 Омск'],
          ['Пн 20:00 МСК', '23:00 Омск'],
          ['Ср 11:00 МСК', '14:00 Омск'],
          ['Ср 13:00 МСК', '16:00 Омск'],
          ['Ср 20:00 МСК', '23:00 Омск'],
          ['Пт 11:00 МСК', '14:00 Омск'],
          ['Пт 13:00 МСК', '16:00 Омск'],
          ['Пт 20:00 МСК', '23:00 Омск'],
        ],
      },
      offline: {
        days: 'Вт, Чт, Сб',
        list: [
          ['Вт 10:00 МСК', '13:00 Омск'],
          ['Вт 12:00 МСК', '15:00 Омск'],
          ['Вт 13:00 МСК', '16:00 Омск'],
          ['Вт 20:00 МСК', '23:00 Омск'],
          ['Чт 10:00 МСК', '13:00 Омск'],
          ['Чт 12:00 МСК', '15:00 Омск'],
          ['Чт 13:00 МСК', '16:00 Омск'],
          ['Сб 10:00 МСК', '13:00 Омск'],
          ['Сб 12:00 МСК', '15:00 Омск'],
        ],
      },
      pair: {
        days: 'По выбору: онлайн (Пн/Ср/Пт) или очно (Вт/Чт/Сб)',
        list: [
          ['Вт 13:00 МСК', 'очно · 16:00 Омск'],
          ['Чт 12:00 МСК', 'очно · 15:00 Омск'],
          ['Ср 20:00 МСК', 'онлайн · 23:00 Омск'],
          ['Пт 13:00 МСК', 'онлайн · 16:00 Омск'],
        ],
      },
    };

    const state = {
      tab: 'live', // live | chat
      mode: 'online', // online | offline | pair
      duration: 60,
      pkg: 1, // 1 | 5 | 10
      slot: 'Пн 11:00 МСК',
      messenger: 'Telegram',
    };

    const fmt = (n) => `${n.toLocaleString('ru-RU')} ₽`;
    const tabBtns = document.querySelectorAll('[data-format-tab]');
    const panels = document.querySelectorAll('[data-format-panel]');
    const modeBtns = document.querySelectorAll('[data-mode]');
    const durBtns = document.querySelectorAll('[data-duration]');
    const pkgBtns = document.querySelectorAll('[data-pkg]');
    const msgBtns = document.querySelectorAll('[data-messenger]');
    const slotsContainer = document.getElementById('slots-container');
    const slotsDaysLabel = document.getElementById('slots-days-label');
    const cabinetsBox = document.getElementById('cabinets-box');
    const totalEl = document.getElementById('price-total');
    const noteEl = document.getElementById('price-note');
    const installmentEl = document.getElementById('installment-note');
    const rulesSummary = document.getElementById('form-summary-rules');
    const submitBtn = document.getElementById('booking-submit-btn');
    const topicSelect = document.getElementById('req-topic');
    const problemText = document.getElementById('req-problem');
    const problemCount = document.getElementById('req-problem-count');
    const bookingForm = document.getElementById('booking-form');
    const bookingResult = document.getElementById('booking-result');
    const slotWrap = document.getElementById('slot-picker-wrap');

    const renderSlots = () => {
      if (!slotsContainer) return;
      const cfg = SLOTS[state.mode];
      if (slotsDaysLabel) slotsDaysLabel.textContent = `Слоты (${cfg.days}):`;
      slotsContainer.innerHTML = '';
      if (!cfg.list.some(([label]) => label === state.slot)) {
        state.slot = cfg.list[0][0];
      }
      cfg.list.forEach(([label, sub]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'slot-btn';
        b.setAttribute('aria-pressed', String(label === state.slot));
        b.innerHTML = `${label}<small>${sub}</small>`;
        b.addEventListener('click', () => {
          state.slot = label;
          slotsContainer.querySelectorAll('.slot-btn').forEach((x) => {
            x.setAttribute('aria-pressed', String(x === b));
          });
          updateSummary();
        });
        slotsContainer.appendChild(b);
      });
    };

    const updateSummary = () => {
      if (state.tab === 'live') {
        const base = PRICES[state.mode][state.duration];
        const perSession = state.pkg === 1 ? base : Math.round(base * 0.75);
        const total = perSession * state.pkg;
        if (totalEl) totalEl.textContent = fmt(total);
        if (noteEl) {
          noteEl.textContent = state.pkg === 1
            ? `Разовая консультация · ${state.duration} мин`
            : `Пакет ${state.pkg} встреч со скидкой 25% (${fmt(perSession)} за сессию)`;
        }
        if (installmentEl) {
          installmentEl.textContent = state.pkg > 1
            ? `Для пакета ${fmt(total)} доступна оплата частями / рассрочка (Долями, Яндекс Сплит — при подключении Prodamus).`
            : 'Для разовых сессий и пакетов доступна оплата картой РФ и СБП с автоматическим чеком «Мой налог» (НПД).';
        }
        if (cabinetsBox) cabinetsBox.hidden = state.mode === 'online';
        if (slotWrap) slotWrap.hidden = false;
        if (rulesSummary) {
          if (state.mode === 'offline' || state.mode === 'pair') {
            rulesSummary.innerHTML = `<strong>Перед оплатой:</strong> 100% предоплата до фиксации слота · чек «Мой налог» (НПД) · при неявке на очную встречу удерживается бронь кабинета <strong>1 500 ₽</strong> (фактический расход, ст. 32 ЗоЗПП). Кабинет из 5 адресов назначает Елена Анатольевна Охлопкова после записи.`;
          } else {
            rulesSummary.innerHTML = `<strong>Перед оплатой:</strong> 100% предоплата до фиксации слота · чек «Мой налог» (НПД) · перенос за 24 ч бесплатно. Для пакетов 5/10 встреч при досрочном отказе возвращается остаток по пакетной цене.`;
          }
        }
        if (submitBtn) submitBtn.textContent = `Перейти к оплате · ${fmt(total)} (демо)`;
      } else {
        if (totalEl) totalEl.textContent = '3 500 ₽';
        if (noteEl) noteEl.textContent = `Окно переписки 2–3 часа · ${state.messenger} · будни 10:00–21:00 МСК`;
        if (installmentEl) {
          installmentEl.textContent = 'Оплата картой РФ и СБП с автоматическим чеком «Мой налог» (НПД).';
        }
        if (cabinetsBox) cabinetsBox.hidden = true;
        if (slotWrap) slotWrap.hidden = true;
        if (rulesSummary) {
          const extra = state.messenger === 'Закрытый чат на сайте'
            ? ' Общение идёт по личному коду доступа — без соцсетей и почты.'
            : '';
          rulesSummary.innerHTML = `<strong>Перед оплатой:</strong> 100% предоплата · чек «Мой налог» (НПД) · время согласуется индивидуально в будни 10:00–21:00 МСК.${extra} Переписка хранится 12 мес., затем удаляется.`;
        }
        if (submitBtn) submitBtn.textContent = 'Перейти к оплате · 3 500 ₽ (демо)';
      }
    };

    const switchTab = (name) => {
      state.tab = name;
      tabBtns.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.formatTab === name)));
      panels.forEach((p) => { p.hidden = p.dataset.formatPanel !== name; });
      if (bookingResult) bookingResult.classList.remove('visible');
      updateSummary();
    };

    tabBtns.forEach((b) => b.addEventListener('click', () => switchTab(b.dataset.formatTab)));
    modeBtns.forEach((b) => b.addEventListener('click', () => {
      state.mode = b.dataset.mode;
      modeBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      renderSlots();
      updateSummary();
    }));
    durBtns.forEach((b) => b.addEventListener('click', () => {
      state.duration = Number(b.dataset.duration);
      durBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      updateSummary();
    }));
    pkgBtns.forEach((b) => b.addEventListener('click', () => {
      state.pkg = Number(b.dataset.pkg);
      pkgBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      updateSummary();
    }));
    msgBtns.forEach((b) => b.addEventListener('click', () => {
      state.messenger = b.dataset.messenger;
      msgBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      updateSummary();
    }));

    // Внешние кнопки быстрого перехода к нужному формату/теме
    document.querySelectorAll('[data-jump-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchTab(btn.dataset.jumpTab);
        bookingSection.scrollIntoView({ behavior: 'smooth' });
      });
    });
    document.querySelectorAll('[data-pick-topic]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (topicSelect) topicSelect.value = btn.dataset.pickTopic;
        switchTab('live');
        bookingSection.scrollIntoView({ behavior: 'smooth' });
        if (problemText) setTimeout(() => problemText.focus(), 400);
      });
    });

    // Живой счётчик символов в обязательном поле проблемы
    if (problemText && problemCount) {
      const syncCount = () => {
        const len = problemText.value.trim().length;
        problemCount.textContent = `${len} / 3 000 зн.`;
      };
      problemText.addEventListener('input', syncCount);
      syncCount();
    }

    if (bookingForm) {
      bookingForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!bookingForm.checkValidity()) {
          const firstBad = bookingForm.querySelector(':invalid:not(:disabled)');
          if (firstBad) firstBad.focus();
          return;
        }
        const topic = topicSelect ? topicSelect.value : '';
        const name = (document.getElementById('req-name')?.value || '').trim();
        const label = state.tab === 'live'
          ? `${state.mode === 'offline' ? 'Очная консультация (Омск)' : state.mode === 'online' ? 'Онлайн-консультация' : 'Парная / семейная консультация'} (${state.duration} мин, ${state.pkg === 1 ? 'разовая' : 'пакет ' + state.pkg + ' встреч'}, слот ${state.slot})`
          : `Консультация по переписке 2–3 ч. (${state.messenger}, 3 500 ₽)`;

        if (bookingResult) {
          bookingResult.innerHTML = `
            <strong>Демо-заявка проверена (без реального списания)</strong><br />
            Имя: <b>${escapeHtml(name)}</b><br />
            Формат: <b>${escapeHtml(label)}</b><br />
            Тема: <b>${escapeHtml(topic)}</b><br />
            <span class="small muted">На боевом сайте после нажатия этой кнопки откроется всплывающее окно оплаты (Prodamus / ЮKassa, СБП, карта РФ, чек «Мой налог») — без ухода с сайта.</span>
          `;
          bookingResult.classList.add('visible');
          bookingResult.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    }

    renderSlots();
    updateSummary();
  }

  // --- Быстрый выбор программы на странице курсов ---
  const cwProgram = document.getElementById('cw-program');
  const waitlistSection = document.getElementById('waitlist');
  document.querySelectorAll('[data-pick-course]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (cwProgram) cwProgram.value = btn.dataset.pickCourse;
      if (waitlistSection) waitlistSection.scrollIntoView({ behavior: 'smooth' });
      const nameInput = document.getElementById('cw-name');
      if (nameInput) setTimeout(() => nameInput.focus(), 400);
    });
  });

  // --- Форма предзаписи на странице курсов ---
  const courseForm = document.getElementById('course-waitlist-form');
  const courseResult = document.getElementById('course-waitlist-result');
  if (courseForm) {
    courseForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!courseForm.checkValidity()) {
        const firstBad = courseForm.querySelector(':invalid');
        if (firstBad) firstBad.focus();
        return;
      }
      const prog = document.getElementById('cw-program')?.value || '';
      const name = (document.getElementById('cw-name')?.value || '').trim();
      if (courseResult) {
        courseResult.innerHTML = `<strong>Предзапись принята (демо-режим)</strong><br />Спасибо, ${escapeHtml(name)}! Вы отметили программу «${escapeHtml(prog)}». На боевом сайте ссылка на оплату (с рассрочкой и чеком «Мой налог») придёт автоматически.`;
        courseResult.classList.add('visible');
      }
    });
  }

  // --- Чат-помощник с кризисной веткой 112 ---
  const chatFab = document.getElementById('chat-fab');
  const chatPanel = document.getElementById('chat-panel');
  const chatClose = document.getElementById('chat-close');
  const chatMessages = document.getElementById('chat-messages');
  const chatForm = document.getElementById('chat-form');
  const chatInput = document.getElementById('chat-input');

  const addChat = (html, who = 'bot') => {
    if (!chatMessages) return;
    const div = document.createElement('div');
    div.className = `chat-msg ${who}`;
    div.innerHTML = html;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  };

  const replyFor = (raw) => {
    const q = raw.toLowerCase();
    if (/суицид|не хочу жить|покончить|самоповреж|насилие прямо|остр(ый|ая|ое)|паническ.*сейчас|кризис/i.test(q)) {
      return 'Если вам или близким сейчас угрожает опасность, онлайн-чат не заменяет экстренную помощь. Позвоните <strong>112</strong> (единый номер экстренных служб) или на круглосуточный телефон доверия МЧС / скорую помощь.';
    }
    if (/аноним|приват|без соц|без почт|скрыт|не вид|написать на сайт/i.test(q)) {
      return 'Вы можете написать психологу напрямую в <strong>закрытый диалог на сайте</strong> — без соцсетей и электронной почты. Сообщения не видны посторонним: вы получите личный код доступа. <a href="#private-contact">Перейти к приватному обращению</a>.';
    }
    if (/переписк|мессенджер|текст/i.test(q)) {
      return '<strong>Переписка (3 500 ₽)</strong> — диалог в реальном времени в согласованное окно 2–3 часа (будни, 10:00–21:00 МСК) в Telegram, VK, MAX или <strong>закрытом чате на сайте</strong> (без соцсетей и почты). Заранее вы присылаете запрос до 3 000 знаков, в конце получаете 3–5 конкретных шагов.';
    }
    if (/цен|стоим|пакет|рассроч|оплат/i.test(q)) {
      return 'Онлайн: 4 000 ₽ (60 мин) / 5 000 ₽ (90 мин). Очно Омск: 5 000 / 6 000 ₽. Парная: 6 000 / 7 000 ₽. Переписка 2–3 ч.: 3 500 ₽. Пакеты 5 и 10 встреч — <strong>скидка 25%</strong>, возможна оплата частями.';
    }
    if (/отмен|перенос|неявк|возврат|брон/i.test(q)) {
      return '100% предоплата фиксирует слот и выдаётся чек «Мой налог». При неявке на очную встречу удерживается фактический расход — бронь кабинета <strong>1 500 ₽</strong> (ст. 32 ЗоЗПП). По пакетам при отказе возвращается остаток по пакетной цене.';
    }
    if (/адрес|кабинет|омск/i.test(q)) {
      return 'В Омске доступны 5 кабинетов (пр. Карла Маркса 18/10 и 24, ул. Орджоникидзе 48, ул. Красногвардейская 45, ул. Герцена 19). Конкретный адрес назначает Елена Анатольевна Охлопкова после записи.';
    }
    if (/подрост|16|17|возраст/i.test(q)) {
      return 'Елена Анатольевна Охлопкова работает с возрастом <strong>16+</strong>. Для клиентов 16–17 лет потребуется письменное согласие родителя или законного представителя.';
    }
    return 'Я помогу сориентироваться по ценам, расписанию, правилам отмены и правилам переписки. Выберите быстрый вопрос выше или напишите свой.';
  };

  if (chatFab && chatPanel) {
    chatFab.addEventListener('click', () => {
      const open = chatPanel.classList.toggle('open');
      chatFab.setAttribute('aria-expanded', String(open));
      if (open && chatInput) chatInput.focus();
    });
  }
  if (chatClose && chatPanel) {
    chatClose.addEventListener('click', () => {
      chatPanel.classList.remove('open');
      if (chatFab) chatFab.setAttribute('aria-expanded', 'false');
    });
  }
  if (chatMessages && chatPanel) {
    chatMessages.addEventListener('click', (e) => {
      if (e.target.closest('a[href^="#"]')) {
        chatPanel.classList.remove('open');
        if (chatFab) chatFab.setAttribute('aria-expanded', 'false');
      }
    });
  }
  document.querySelectorAll('[data-chat-q]').forEach((b) => {
    b.addEventListener('click', () => {
      const text = b.textContent.trim();
      addChat(escapeHtml(text), 'user');
      addChat(replyFor(b.dataset.chatQ || text), 'bot');
    });
  });
  if (chatForm && chatInput) {
    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = chatInput.value.trim();
      if (!val) return;
      addChat(escapeHtml(val), 'user');
      addChat(replyFor(val), 'bot');
      chatInput.value = '';
    });
  }

  // --- Приватный диалог на сайте по личному коду (без соцсетей и почты) ---
  const privateDialog = document.getElementById('private-dialog');
  if (privateDialog) {
    const STORAGE_KEY = 'elena_private_threads_v1';
    const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const pTabBtns = privateDialog.querySelectorAll('[data-private-tab]');
    const pTabsWrap = document.getElementById('private-tabs-wrap');
    const pNewPanel = document.getElementById('private-panel-new');
    const pOpenPanel = document.getElementById('private-panel-open');
    const pThreadView = document.getElementById('private-thread-view');
    const pNewForm = document.getElementById('private-new-form');
    const pOpenForm = document.getElementById('private-open-form');
    const pReplyForm = document.getElementById('private-reply-form');
    const pAliasInput = document.getElementById('priv-alias');
    const pTextInput = document.getElementById('priv-text');
    const pTextCount = document.getElementById('priv-count');
    const pCodeInput = document.getElementById('priv-code');
    const pOpenError = document.getElementById('priv-open-error');
    const pActiveCodeEl = document.getElementById('priv-active-code');
    const pCopyBtn = document.getElementById('priv-copy-code');
    const pCopyHint = document.getElementById('priv-copy-hint');
    const pThreadAliasEl = document.getElementById('priv-thread-alias');
    const pThreadLog = document.getElementById('private-thread-log');
    const pReplyInput = document.getElementById('priv-reply-text');
    const pExitBtn = document.getElementById('priv-exit-thread');

    let activeCode = '';

    const loadThreads = () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : {};
      } catch (_) {
        return {};
      }
    };

    const saveThreads = (data) => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch (_) { /* ignore quota / privacy mode */ }
    };

    const genCode = (existing) => {
      const rand = (n) => {
        if (window.crypto && window.crypto.getRandomValues) {
          const buf = new Uint32Array(n);
          window.crypto.getRandomValues(buf);
          return Array.from(buf, (v) => CODE_CHARS[v % CODE_CHARS.length]).join('');
        }
        let s = '';
        for (let i = 0; i < n; i++) s += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
        return s;
      };
      let code = '';
      do {
        code = `EO-${rand(4)}-${rand(4)}`;
      } while (existing && existing[code]);
      return code;
    };

    const formatTime = () => {
      try {
        return new Date().toLocaleString('ru-RU', {
          day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit',
        });
      } catch (_) {
        return '';
      }
    };

    const setPrivateTab = (tab) => {
      pTabBtns.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.privateTab === tab)));
      if (pTabsWrap) pTabsWrap.hidden = false;
      if (pNewPanel) pNewPanel.hidden = tab !== 'new';
      if (pOpenPanel) pOpenPanel.hidden = tab !== 'open';
      if (pThreadView) pThreadView.hidden = true;
      if (pOpenError) {
        pOpenError.hidden = true;
        pOpenError.classList.remove('visible');
        pOpenError.textContent = '';
      }
      activeCode = '';
    };

    const renderThread = (code, thread) => {
      activeCode = code;
      if (pTabsWrap) pTabsWrap.hidden = true;
      if (pNewPanel) pNewPanel.hidden = true;
      if (pOpenPanel) pOpenPanel.hidden = true;
      if (pThreadView) pThreadView.hidden = false;
      if (pActiveCodeEl) pActiveCodeEl.textContent = code;
      if (pThreadAliasEl) pThreadAliasEl.textContent = thread.alias || 'Вы';
      if (pCopyHint) pCopyHint.textContent = '';
      if (!pThreadLog) return;
      pThreadLog.innerHTML = '';
      (thread.messages || []).forEach((m) => {
        const div = document.createElement('div');
        div.className = `private-msg ${m.from === 'client' ? 'client' : 'system'}`;
        const author = m.from === 'client' ? (thread.alias || 'Вы') : 'Закрытый канал (демо)';
        div.innerHTML = `<div class="private-msg-meta">${escapeHtml(author)} · ${escapeHtml(m.time || '')}</div><div>${escapeHtml(m.text)}</div>`;
        pThreadLog.appendChild(div);
      });
      pThreadLog.scrollTop = pThreadLog.scrollHeight;
    };

    pTabBtns.forEach((b) => b.addEventListener('click', () => setPrivateTab(b.dataset.privateTab)));

    document.querySelectorAll('[data-private-start]').forEach((btn) => {
      btn.addEventListener('click', () => setPrivateTab(btn.dataset.privateStart || 'new'));
    });

    if (pTextInput && pTextCount) {
      const syncPrivCount = () => {
        pTextCount.textContent = `${pTextInput.value.trim().length} / 2 000 зн.`;
      };
      pTextInput.addEventListener('input', syncPrivCount);
      syncPrivCount();
    }

    if (pNewForm) {
      pNewForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!pNewForm.checkValidity()) {
          const firstBad = pNewForm.querySelector(':invalid');
          if (firstBad) firstBad.focus();
          return;
        }
        const threads = loadThreads();
        const code = genCode(threads);
        const alias = (pAliasInput?.value || '').trim() || 'Клиент';
        const text = (pTextInput?.value || '').trim();
        const now = formatTime();
        const thread = {
          alias,
          createdAt: now,
          messages: [
            { from: 'client', text, time: now },
            {
              from: 'system',
              text: 'Обращение сохранено в закрытом диалоге. На этом превью переписка хранится локально в вашем браузере (для проверки механики). На боевом сайте (сервер в РФ, 152-ФЗ) сообщение увидит только Елена Анатольевна Охлопкова, а её ответ появится здесь же по вашему коду. Срок хранения — 12 месяцев.',
              time: now,
            },
          ],
        };
        threads[code] = thread;
        saveThreads(threads);
        pNewForm.reset();
        if (pTextCount) pTextCount.textContent = '0 / 2 000 зн.';
        renderThread(code, thread);
      });
    }

    if (pOpenForm) {
      pOpenForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const code = (pCodeInput?.value || '').trim().toUpperCase();
        const threads = loadThreads();
        if (!code || !threads[code]) {
          if (pOpenError) {
            pOpenError.hidden = false;
            pOpenError.classList.add('visible');
            pOpenError.textContent = 'Диалог с таким кодом не найден в этом браузере. Проверьте код (в демо-версии обращения сохраняются только на том устройстве, где были созданы).';
          }
          return;
        }
        if (pOpenError) {
          pOpenError.hidden = true;
          pOpenError.classList.remove('visible');
          pOpenError.textContent = '';
        }
        renderThread(code, threads[code]);
      });
    }

    if (pReplyForm) {
      pReplyForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!activeCode) return;
        const text = (pReplyInput?.value || '').trim();
        if (text.length < 2) {
          if (pReplyInput) pReplyInput.focus();
          return;
        }
        const threads = loadThreads();
        const thread = threads[activeCode];
        if (!thread) return;
        thread.messages.push({ from: 'client', text, time: formatTime() });
        saveThreads(threads);
        if (pReplyInput) pReplyInput.value = '';
        renderThread(activeCode, thread);
      });
    }

    if (pCopyBtn) {
      let copyTimer = null;
      const showCopied = () => {
        pCopyBtn.textContent = 'Скопировано ✓';
        if (pCopyHint) pCopyHint.textContent = 'Код скопирован';
        if (copyTimer) clearTimeout(copyTimer);
        copyTimer = setTimeout(() => {
          pCopyBtn.textContent = 'Скопировать код';
        }, 2000);
      };
      const fallbackCopy = (text) => {
        try {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          const ok = document.execCommand('copy');
          document.body.removeChild(ta);
          return ok;
        } catch (_) {
          return false;
        }
      };
      pCopyBtn.addEventListener('click', () => {
        if (!activeCode) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(activeCode).then(showCopied).catch(() => {
            if (fallbackCopy(activeCode)) showCopied();
            else if (pCopyHint) pCopyHint.textContent = 'Выделите и скопируйте код вручную';
          });
        } else if (fallbackCopy(activeCode)) {
          showCopied();
        } else if (pCopyHint) {
          pCopyHint.textContent = 'Выделите и скопируйте код вручную';
        }
      });
    }

    if (pExitBtn) {
      pExitBtn.addEventListener('click', () => setPrivateTab('open'));
    }
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[ch]));
  }
})();
