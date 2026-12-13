import { SUBSIDIARIES, I18N } from './data.js';

export function getLang() {
  const saved = localStorage.getItem('hansai_lang');
  return saved === 'id' ? 'id' : 'en';
}

export function setLang(lang) {
  const normalized = lang === 'id' ? 'id' : 'en';
  localStorage.setItem('hansai_lang', normalized);
  document.documentElement.lang = normalized;
  applyTranslations(normalized);
  updateLangButtons(normalized);
  window.dispatchEvent(new CustomEvent('hansai:langchange', { detail: { lang: normalized } }));
}

export function applyTranslations(lang = getLang()) {
  const dict = I18N[lang] || I18N.en;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) {
      el.textContent = dict[key];
    }
  });
}

function updateLangButtons(lang) {
  document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
    const isCurrent = btn.getAttribute('data-lang-btn') === lang;
    btn.setAttribute('aria-pressed', String(isCurrent));
    if (isCurrent) {
      btn.classList.add('bg-[#155AA8]', 'text-white');
      btn.classList.remove('text-current', 'opacity-70');
    } else {
      btn.classList.remove('bg-[#155AA8]', 'text-white');
      btn.classList.add('opacity-70');
    }
  });
}

function buildHeader(activePage, heroMode) {
  const linkClass = (page) =>
    `text-[13px] font-medium tracking-[0.02em] transition-colors duration-200 whitespace-nowrap ${
      activePage === page
        ? 'text-[#2489D8] font-semibold'
        : 'hover:text-[#2489D8]'
    }`;

  const subsidiaryMenuItems = SUBSIDIARIES.map(
    (s) => `
      <div class="group/item flex items-center justify-between gap-3 rounded-md px-3 py-2.5 transition-colors hover:bg-[#F3F5F8]">
        <a href="subsidiary.html?company=${s.slug}" class="min-w-0 flex-1">
          <div class="flex items-center gap-2">
            <span class="text-[10px] font-semibold tracking-wider text-[#155AA8]">${s.code}</span>
            <span class="truncate text-xs font-semibold tracking-wide text-[#0B2342] group-hover/item:text-[#155AA8]">${s.name}</span>
          </div>
          <p class="mt-0.5 truncate text-[11px] text-slate-500">${s.industry.en}</p>
        </a>
        <a href="${s.url}" target="_blank" rel="noopener noreferrer" aria-label="Visit ${s.name} external website"
           class="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded border border-slate-200 text-slate-500 transition-colors hover:border-[#155AA8] hover:bg-[#155AA8] hover:text-white">
          <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
          </svg>
        </a>
      </div>
    `
  ).join('');

  return `
    <header id="site-header" data-hero-mode="${heroMode ? 'true' : 'false'}"
      class="site-header fixed top-0 left-0 right-0 z-50 ${heroMode ? 'is-transparent text-white' : 'is-solid text-[#0B2342]'}">
      <div class="container-corporate">
        <div class="flex h-20 items-center justify-between gap-4">
          <!-- Brand Logo -->
          <a href="index.html" class="flex shrink-0 items-center py-1" aria-label="HANSAI INTERNATIONAL GROUP Home">
            <img id="header-logo-light" src="assets/brand/logo-horizontal-light.png" alt="HANSAI INTERNATIONAL GROUP"
              class="h-10 w-auto object-contain ${heroMode ? 'block' : 'hidden'}" />
            <img id="header-logo-dark" src="assets/brand/logo-horizontal-dark.png" alt="HANSAI INTERNATIONAL GROUP"
              class="h-10 w-auto object-contain ${heroMode ? 'hidden' : 'block'}" />
          </a>

          <!-- Desktop Navigation -->
          <nav class="hidden xl:flex items-center gap-6" aria-label="Primary Navigation">
            <a href="index.html" class="${linkClass('home')}" data-i18n="nav.home">Home</a>

            <!-- About Us Dropdown -->
            <div class="nav-dropdown relative">
              <a href="about.html" class="${linkClass('about')} inline-flex items-center gap-1 py-2" aria-haspopup="true">
                <span data-i18n="nav.about">About Us</span>
                <svg class="h-3.5 w-3.5 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </a>
              <div class="nav-dropdown-panel absolute left-0 top-full pt-2 w-60">
                <div class="rounded-lg border border-slate-200/90 bg-white p-2 shadow-xl text-[#0B2342]">
                  <a href="about.html" class="block rounded-md px-3 py-2 text-xs font-semibold hover:bg-[#F3F5F8] hover:text-[#155AA8]" data-i18n="nav.aboutOverview">About HANSAI</a>
                  <a href="group-advantage.html" class="block rounded-md px-3 py-2 text-xs font-semibold hover:bg-[#F3F5F8] hover:text-[#155AA8]" data-i18n="nav.dropdownAdvantage">Our Group Advantage</a>
                  <a href="governance.html" class="block rounded-md px-3 py-2 text-xs font-semibold hover:bg-[#F3F5F8] hover:text-[#155AA8]" data-i18n="nav.governance">Corporate Governance</a>
                  <a href="careers.html" class="block rounded-md px-3 py-2 text-xs font-semibold hover:bg-[#F3F5F8] hover:text-[#155AA8]" data-i18n="nav.careers">Careers</a>
                </div>
              </div>
            </div>

            <!-- Our Businesses Dropdown -->
            <div class="nav-dropdown relative">
              <a href="businesses.html" class="${linkClass('businesses')} inline-flex items-center gap-1 py-2" aria-haspopup="true">
                <span data-i18n="nav.businesses">Our Businesses</span>
                <svg class="h-3.5 w-3.5 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </a>
              <div class="nav-dropdown-panel absolute left-0 top-full pt-2 w-[380px]">
                <div class="rounded-lg border border-slate-200/90 bg-white p-3 shadow-2xl text-[#0B2342]">
                  <div class="mb-2 flex items-center justify-between border-b border-slate-100 pb-2 px-1">
                    <span class="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">HANSAI Operating Subsidiaries</span>
                    <a href="businesses.html" class="text-[11px] font-semibold text-[#155AA8] hover:underline" data-i18n="nav.dropdownPortfolio">All Businesses →</a>
                  </div>
                  <div class="space-y-0.5">
                    ${subsidiaryMenuItems}
                  </div>
                  <div class="mt-2 border-t border-slate-100 pt-2 px-1 flex items-center justify-between">
                    <a href="group-advantage.html" class="text-[11px] font-semibold text-[#0B2342] hover:text-[#155AA8]" data-i18n="nav.dropdownAdvantage">Our Group Advantage →</a>
                    <span class="text-[10px] text-slate-400">External links open subsidiary sites</span>
                  </div>
                </div>
              </div>
            </div>

            <a href="industries.html" class="${linkClass('industries')}" data-i18n="nav.industries">Industries</a>
            <a href="responsibility.html" class="${linkClass('responsibility')}" data-i18n="nav.responsibility">Corporate Responsibility</a>
            <a href="news.html" class="${linkClass('news')}" data-i18n="nav.news">News & Insights</a>
            <a href="contact.html" class="${linkClass('contact')}" data-i18n="nav.contact">Contact</a>
          </nav>

          <!-- Right Actions -->
          <div class="hidden xl:flex items-center gap-3 shrink-0">
            <div class="inline-flex items-center rounded border border-current/20 p-0.5 text-[11px] font-semibold" role="group" aria-label="Language Selector">
              <button type="button" data-lang-btn="en" class="rounded px-2 py-1 transition-colors cursor-pointer">EN</button>
              <button type="button" data-lang-btn="id" class="rounded px-2 py-1 transition-colors cursor-pointer">ID</button>
            </div>
            <a href="contact.html"
              class="inline-flex items-center gap-2 rounded bg-[#155AA8] px-4 py-2.5 text-xs font-semibold tracking-wider uppercase text-white transition-colors hover:bg-[#2489D8]"
              data-i18n="nav.contactCta">
              Contact Us
            </a>
          </div>

          <!-- Mobile Controls -->
          <div class="flex xl:hidden items-center gap-2">
            <div class="inline-flex items-center rounded border border-current/20 p-0.5 text-[11px] font-semibold">
              <button type="button" data-lang-btn="en" class="rounded px-2 py-1 cursor-pointer">EN</button>
              <button type="button" data-lang-btn="id" class="rounded px-2 py-1 cursor-pointer">ID</button>
            </div>
            <button id="mobile-menu-toggle" type="button" aria-label="Open navigation menu" aria-expanded="false"
              class="inline-flex h-10 w-10 items-center justify-center rounded border border-current/20">
              <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <!-- Mobile Navigation Drawer -->
      <div id="mobile-drawer" class="hidden xl:hidden fixed inset-x-0 top-20 bottom-0 bg-[#080B10]/95 backdrop-blur-md text-white overflow-y-auto border-t border-white/10">
        <div class="container-corporate py-6 space-y-6">
          <div class="grid gap-1 text-base font-medium">
            <a href="index.html" class="rounded px-3 py-2.5 hover:bg-white/10" data-i18n="nav.home">Home</a>
            <a href="about.html" class="rounded px-3 py-2.5 hover:bg-white/10" data-i18n="nav.about">About Us</a>
            <a href="businesses.html" class="rounded px-3 py-2.5 hover:bg-white/10" data-i18n="nav.businesses">Our Businesses</a>
            <a href="industries.html" class="rounded px-3 py-2.5 hover:bg-white/10" data-i18n="nav.industries">Industries</a>
            <a href="group-advantage.html" class="rounded px-3 py-2.5 hover:bg-white/10" data-i18n="nav.dropdownAdvantage">Our Group Advantage</a>
            <a href="responsibility.html" class="rounded px-3 py-2.5 hover:bg-white/10" data-i18n="nav.responsibility">Corporate Responsibility</a>
            <a href="governance.html" class="rounded px-3 py-2.5 hover:bg-white/10" data-i18n="nav.governance">Corporate Governance</a>
            <a href="news.html" class="rounded px-3 py-2.5 hover:bg-white/10" data-i18n="nav.news">News & Insights</a>
            <a href="careers.html" class="rounded px-3 py-2.5 hover:bg-white/10" data-i18n="nav.careers">Careers</a>
            <a href="contact.html" class="rounded px-3 py-2.5 hover:bg-white/10" data-i18n="nav.contact">Contact</a>
          </div>

          <div class="border-t border-white/10 pt-5">
            <p class="px-3 text-[11px] font-bold uppercase tracking-[0.14em] text-[#2489D8] mb-3">Group Subsidiaries</p>
            <div class="space-y-2">
              ${SUBSIDIARIES.map(
                (s) => `
                  <div class="flex items-center justify-between rounded bg-white/5 px-3 py-2.5">
                    <a href="subsidiary.html?company=${s.slug}" class="text-xs font-semibold text-white hover:text-[#2489D8]">${s.name}</a>
                    <a href="${s.url}" target="_blank" rel="noopener noreferrer" class="text-[11px] text-[#2489D8] underline">Website ↗</a>
                  </div>
                `
              ).join('')}
            </div>
          </div>

          <div class="pt-2">
            <a href="contact.html" class="block w-full rounded bg-[#155AA8] py-3 text-center text-sm font-semibold text-white" data-i18n="nav.contactCta">Contact Us</a>
          </div>
        </div>
      </div>
    </header>
  `;
}

function buildFooter() {
  return `
    <footer class="bg-[#080B10] text-white border-t border-white/10">
      <div class="container-corporate py-16 lg:py-20">
        <div class="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <!-- Brand Column -->
          <div class="lg:col-span-4 space-y-6">
            <a href="index.html" class="inline-block" aria-label="HANSAI INTERNATIONAL GROUP">
              <img src="assets/brand/logo-light.png" alt="HANSAI INTERNATIONAL GROUP" class="h-24 w-auto object-contain" />
            </a>
            <p class="text-sm font-medium tracking-wide text-[#2489D8]" data-i18n="footer.tagline">
              Building Industries. Connecting Opportunities.
            </p>
            <p class="text-xs leading-relaxed text-slate-400 max-w-sm">
              Diversified Industrial, Maritime &amp; Infrastructure Group headquartered in Indonesia, overseeing five specialized operating entities.
            </p>
            <!-- Social Media Placeholders -->
            <div class="flex items-center gap-3 pt-2" aria-label="Corporate Social Channels">
              <a href="contact.html" aria-label="LinkedIn (Official link pending)" title="LinkedIn (Placeholder)"
                class="inline-flex h-9 w-9 items-center justify-center rounded border border-white/15 text-slate-400 transition-colors hover:border-[#2489D8] hover:text-white">
                <svg class="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z"/></svg>
              </a>
              <a href="contact.html" aria-label="X / Twitter (Official link pending)" title="X (Placeholder)"
                class="inline-flex h-9 w-9 items-center justify-center rounded border border-white/15 text-slate-400 transition-colors hover:border-[#2489D8] hover:text-white">
                <svg class="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
              </a>
              <a href="contact.html" aria-label="YouTube (Official link pending)" title="YouTube (Placeholder)"
                class="inline-flex h-9 w-9 items-center justify-center rounded border border-white/15 text-slate-400 transition-colors hover:border-[#2489D8] hover:text-white">
                <svg class="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
              </a>
            </div>
          </div>

          <!-- Group Businesses -->
          <div class="lg:col-span-4 space-y-4">
            <h3 class="text-xs font-bold uppercase tracking-[0.14em] text-slate-400" data-i18n="footer.groupBusinesses">Group Businesses</h3>
            <ul class="space-y-3 text-sm">
              ${SUBSIDIARIES.map(
                (s) => `
                  <li class="flex items-center justify-between gap-2 border-b border-white/5 pb-2">
                    <a href="subsidiary.html?company=${s.slug}" class="text-slate-200 hover:text-[#2489D8] transition-colors">${s.name}</a>
                    <a href="${s.url}" target="_blank" rel="noopener noreferrer" class="text-[11px] font-medium text-[#2489D8] hover:underline shrink-0">Site ↗</a>
                  </li>
                `
              ).join('')}
            </ul>
          </div>

          <!-- Corporate Links -->
          <div class="lg:col-span-2 space-y-4">
            <h3 class="text-xs font-bold uppercase tracking-[0.14em] text-slate-400" data-i18n="footer.corporateLinks">Corporate</h3>
            <ul class="space-y-2.5 text-sm text-slate-300">
              <li><a href="about.html" class="hover:text-[#2489D8] transition-colors" data-i18n="nav.about">About Us</a></li>
              <li><a href="businesses.html" class="hover:text-[#2489D8] transition-colors" data-i18n="nav.businesses">Our Businesses</a></li>
              <li><a href="industries.html" class="hover:text-[#2489D8] transition-colors" data-i18n="nav.industries">Industries</a></li>
              <li><a href="group-advantage.html" class="hover:text-[#2489D8] transition-colors" data-i18n="nav.dropdownAdvantage">Group Advantage</a></li>
              <li><a href="responsibility.html" class="hover:text-[#2489D8] transition-colors" data-i18n="nav.responsibility">Corporate Responsibility</a></li>
              <li><a href="news.html" class="hover:text-[#2489D8] transition-colors" data-i18n="nav.news">News &amp; Insights</a></li>
            </ul>
          </div>

          <!-- Governance & Contact -->
          <div class="lg:col-span-2 space-y-4">
            <h3 class="text-xs font-bold uppercase tracking-[0.14em] text-slate-400" data-i18n="footer.governance">Governance &amp; Careers</h3>
            <ul class="space-y-2.5 text-sm text-slate-300">
              <li><a href="governance.html" class="hover:text-[#2489D8] transition-colors" data-i18n="nav.governance">Corporate Governance</a></li>
              <li><a href="careers.html" class="hover:text-[#2489D8] transition-colors" data-i18n="nav.careers">Careers</a></li>
              <li><a href="contact.html" class="hover:text-[#2489D8] transition-colors" data-i18n="nav.contact">Contact</a></li>
            </ul>
            <div class="pt-4 text-xs text-slate-400 space-y-1">
              <p class="font-semibold text-slate-200">Headquarters</p>
              <p>Indonesia</p>
              <p class="text-[11px] text-slate-500">[Insert Verified Address]</p>
            </div>
          </div>
        </div>

        <div class="mt-14 flex flex-col gap-4 border-t border-white/10 pt-8 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p data-i18n="footer.copyright">© 2026 HANSAI INTERNATIONAL GROUP. All Rights Reserved.</p>
          <p>Connecting Businesses. Empowering Industries. Expanding Global Opportunities.</p>
        </div>
      </div>
    </footer>
  `;
}

export function initLayout({ activePage = 'home', heroMode = false } = {}) {
  const headerMount = document.getElementById('header-mount');
  const footerMount = document.getElementById('footer-mount');

  if (headerMount) headerMount.innerHTML = buildHeader(activePage, heroMode);
  if (footerMount) footerMount.innerHTML = buildFooter();

  // Language initialization & toggles
  const currentLang = getLang();
  document.documentElement.lang = currentLang;
  applyTranslations(currentLang);
  updateLangButtons(currentLang);

  document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setLang(btn.getAttribute('data-lang-btn'));
    });
  });

  // Scroll behavior for heroMode header
  const header = document.getElementById('site-header');
  const logoLight = document.getElementById('header-logo-light');
  const logoDark = document.getElementById('header-logo-dark');

  if (header && heroMode) {
    const syncHeaderState = () => {
      const scrolled = window.scrollY > 48;
      if (scrolled) {
        header.classList.remove('is-transparent', 'text-white');
        header.classList.add('is-solid', 'text-[#0B2342]');
        logoLight?.classList.add('hidden');
        logoDark?.classList.remove('hidden');
      } else {
        header.classList.add('is-transparent', 'text-white');
        header.classList.remove('is-solid', 'text-[#0B2342]');
        logoLight?.classList.remove('hidden');
        logoDark?.classList.add('hidden');
      }
    };
    syncHeaderState();
    window.addEventListener('scroll', syncHeaderState, { passive: true });
  }

  // Mobile menu toggle
  const toggleBtn = document.getElementById('mobile-menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  if (toggleBtn && drawer) {
    toggleBtn.addEventListener('click', () => {
      const isOpen = !drawer.classList.contains('hidden');
      drawer.classList.toggle('hidden', isOpen);
      toggleBtn.setAttribute('aria-expanded', String(!isOpen));
      document.body.style.overflow = isOpen ? '' : 'hidden';
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !drawer.classList.contains('hidden')) {
        drawer.classList.add('hidden');
        toggleBtn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  }
}
