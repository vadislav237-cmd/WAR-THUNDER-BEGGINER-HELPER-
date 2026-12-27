/* ==========================================================================
   WT Старт — выбор языка RU / EN без зависимостей
   --------------------------------------------------------------------------
   Как это работает:
   • элементы с data-i18n="key"        — переводится textContent;
   • элементы с data-i18n-html="key"   — переводится innerHTML (ссылки, <br>, <b>);
   • элементы с data-i18n-attr="attr:key; attr2:key2" — переводятся атрибуты
     (aria-label, alt, placeholder, title, content и т. п.);
   • русский текст берётся из самой разметки (он запоминается при первом
     применении), английский — из словаря, зарегистрированного через register().
   Публичный API: window.WT_I18N = { t, apply, register, setLang, getLang,
                                     fmtInt, fmtDeg, missingKeys }.
   Событие смены языка: document → 'wt:langchange' (detail.lang).
   ========================================================================== */
(() => {
  'use strict';

  const STORAGE_KEY = 'wt-lang';
  const SUPPORTED = ['ru', 'en'];
  const DEFAULT_LANG = 'ru';

  /** Словари по языкам: { ru: {...}, en: {...} } — вложенные объекты. */
  const dicts = { ru: {}, en: {} };
  /** Ключи, для которых не нашлось перевода на текущем языке (для проверок). */
  const missing = new Set();

  const isPlainObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

  const deepMerge = (target, source) => {
    Object.keys(source).forEach((key) => {
      const value = source[key];
      if (isPlainObject(value)) {
        if (!isPlainObject(target[key])) target[key] = {};
        deepMerge(target[key], value);
      } else {
        target[key] = value;
      }
    });
    return target;
  };

  const readStoredLang = () => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      return SUPPORTED.includes(stored) ? stored : null;
    } catch (error) {
      return null;
    }
  };

  const readUrlLang = () => {
    try {
      const value = new URLSearchParams(window.location.search).get('lang');
      return SUPPORTED.includes(value) ? value : null;
    } catch (error) {
      return null;
    }
  };

  let current = readUrlLang() || readStoredLang() || DEFAULT_LANG;

  /* ---------- Доступ к словарю ---------- */

  /** Ищет вложенный ключ: 'hero.title' → dict.hero.title. */
  const lookup = (lang, key) => {
    const dict = dicts[lang];
    if (!dict || !key) return undefined;
    return String(key).split('.').reduce((node, part) => (
      node !== null && node !== undefined && typeof node === 'object' ? node[part] : undefined
    ), dict);
  };

  const interpolate = (template, vars) => String(template).replace(/\{(\w+)\}/g, (match, name) => (
    vars && Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match
  ));

  /**
   * Перевод по ключу для программно собираемых строк (сообщения, тосты, aria).
   * Если перевода на текущем языке нет — берётся русский вариант, затем сам ключ.
   */
  const t = (key, vars = {}) => {
    let value = lookup(current, key);
    if (value === undefined) {
      if (current !== 'ru') missing.add(key);
      value = lookup('ru', key);
    }
    if (value === undefined) return key;
    if (typeof value === 'function') {
      try {
        return String(value(vars));
      } catch (error) {
        return key;
      }
    }
    return interpolate(value, vars);
  };

  /* ---------- Применение переводов к разметке ---------- */

  /** Оригинальные (русские) тексты и атрибуты каждого элемента. */
  const originals = new WeakMap();
  const originalOf = (el) => {
    let record = originals.get(el);
    if (!record) {
      record = { text: null, html: null, attrs: {} };
      originals.set(el, record);
    }
    return record;
  };

  /** Значение для атрибута/разметки: в RU — оригинал, в EN — словарь (или оригинал). */
  const resolveStatic = (key, fallback) => {
    if (current === 'ru') return fallback;
    const value = lookup(current, key);
    if (value === undefined) {
      missing.add(key);
      return fallback;
    }
    return typeof value === 'function' ? String(value({})) : String(value);
  };

  const syncSwitches = () => {
    document.querySelectorAll('[data-lang]').forEach((button) => {
      const active = button.dataset.lang === current;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  };

  /**
   * Применяет текущий язык к разметке внутри root (по умолчанию — весь документ).
   * Безопасно вызывать повторно: оригиналы сохраняются только при первом вызове.
   */
  const apply = (root = document) => {
    const scope = root && typeof root.querySelectorAll === 'function' ? root : document;

    scope.querySelectorAll('[data-i18n-html]').forEach((el) => {
      const record = originalOf(el);
      if (record.html === null) record.html = el.innerHTML;
      const value = resolveStatic(el.dataset.i18nHtml, record.html);
      if (el.innerHTML !== value) el.innerHTML = value;
    });

    scope.querySelectorAll('[data-i18n]').forEach((el) => {
      const record = originalOf(el);
      if (record.text === null) record.text = el.textContent;
      const value = resolveStatic(el.dataset.i18n, record.text);
      if (el.textContent !== value) el.textContent = value;
    });

    scope.querySelectorAll('[data-i18n-attr]').forEach((el) => {
      const record = originalOf(el);
      el.dataset.i18nAttr.split(';').forEach((pair) => {
        const split = pair.indexOf(':');
        if (split < 0) return;
        const attr = pair.slice(0, split).trim();
        const key = pair.slice(split + 1).trim();
        if (!attr || !key) return;
        if (!Object.prototype.hasOwnProperty.call(record.attrs, attr)) {
          record.attrs[attr] = el.getAttribute(attr) || '';
        }
        const value = resolveStatic(key, record.attrs[attr]);
        if (el.getAttribute(attr) !== value) el.setAttribute(attr, value);
      });
    });

    document.documentElement.lang = current;
    syncSwitches();
  };

  /* ---------- Смена языка ---------- */

  const setLang = (lang, options = {}) => {
    if (!SUPPORTED.includes(lang) || lang === current) {
      syncSwitches();
      return false;
    }
    current = lang;
    if (options.persist !== false) {
      try {
        window.localStorage.setItem(STORAGE_KEY, lang);
      } catch (error) {
        /* Приватный режим или запрет localStorage — язык просто не запомнится */
      }
    }
    apply(document);
    document.dispatchEvent(new CustomEvent('wt:langchange', { detail: { lang: current } }));
    return true;
  };

  /* ---------- Форматирование чисел ---------- */

  const fmtInt = (value) => Math.round(Number(value) || 0).toLocaleString(current === 'en' ? 'en-US' : 'ru-RU');
  const fmtDeg = (value) => `${Number((Number(value) || 0).toFixed(1)).toLocaleString(current === 'en' ? 'en-US' : 'ru-RU')}°`;

  /* ---------- Публичный API ---------- */

  window.WT_I18N = {
    t,
    apply,
    setLang,
    getLang: () => current,
    register: (dictionary) => {
      if (!isPlainObject(dictionary)) return;
      SUPPORTED.forEach((lang) => {
        if (isPlainObject(dictionary[lang])) deepMerge(dicts[lang], dictionary[lang]);
      });
    },
    fmtInt,
    fmtDeg,
    missingKeys: () => Array.from(missing)
  };

  /* ---------- События переключателей ---------- */

  document.addEventListener('click', (event) => {
    const button = event.target && event.target.closest ? event.target.closest('[data-lang]') : null;
    if (!button) return;
    setLang(button.dataset.lang);
  });

  /* Стартовое применение — после того как все deferred-скрипты зарегистрировали словари. */
  const boot = () => {
    apply(document);
    if (readUrlLang()) {
      try {
        window.localStorage.setItem(STORAGE_KEY, current);
      } catch (error) { /* ignore */ }
    }
  };
  if (document.readyState === 'complete') boot();
  else document.addEventListener('DOMContentLoaded', boot, { once: true });
})();
