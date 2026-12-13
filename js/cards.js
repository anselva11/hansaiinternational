import { SUBSIDIARIES, INDUSTRIES } from './data.js';
import { getLang } from './layout.js';

export function renderSubsidiaryCards(mountId) {
  const mount = document.getElementById(mountId);
  if (!mount) return;

  const render = () => {
    const lang = getLang();
    mount.innerHTML = SUBSIDIARIES.map(
      (s) => `
      <article data-motion-item
        class="group flex flex-col overflow-hidden rounded-lg border border-slate-200/90 bg-white transition-all duration-300 hover:border-[#155AA8]/40 hover:shadow-xl hover:shadow-[#0B2342]/8">
        <!-- Industrial Photography -->
        <div class="relative aspect-[16/10] overflow-hidden bg-[#0B2342]">
          <img src="${s.image}" alt="${s.name} — ${s.industry[lang]}" loading="lazy"
            class="corporate-img-zoom h-full w-full object-cover" />
          <div class="absolute inset-0 bg-gradient-to-t from-[#080B10]/85 via-[#080B10]/20 to-transparent"></div>
          <div class="absolute top-4 left-4 flex items-center gap-2">
            <span class="rounded bg-[#0B2342]/90 px-2.5 py-1 text-[11px] font-bold tracking-[0.14em] text-white backdrop-blur-sm">
              ${s.code}
            </span>
          </div>
          <div class="absolute bottom-4 left-4 right-4">
            <p class="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2489D8]">
              ${s.industry[lang]}
            </p>
            <h3 class="mt-1 font-display text-xl font-bold tracking-tight text-white">
              ${s.name}
            </h3>
          </div>
        </div>

        <!-- Card Body -->
        <div class="flex flex-1 flex-col p-6 sm:p-7">
          <div class="flex items-center gap-2.5 border-b border-slate-100 pb-4">
            <img src="assets/brand/globe-emblem.png" alt="" class="h-5 w-5 object-contain" />
            <span class="text-xs font-bold tracking-[0.08em] text-[#0B2342]">${s.name}</span>
          </div>

          <p class="mt-4 text-sm leading-relaxed text-slate-600">
            ${s.description[lang]}
          </p>

          <!-- Core Business Activities / Divisions -->
          <div class="mt-5 flex-1">
            <h4 class="text-[11px] font-bold uppercase tracking-[0.12em] text-[#0B2342]">
              ${s.divisionsLabel[lang]}
            </h4>
            <ul class="mt-2.5 space-y-1.5">
              ${s.divisions[lang]
                .slice(0, 5)
                .map(
                  (item) => `
                  <li class="flex items-start gap-2 text-xs text-slate-600">
                    <span class="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#155AA8]"></span>
                    <span>${item}</span>
                  </li>
                `
                )
                .join('')}
            </ul>
            ${
              s.divisions[lang].length > 5
                ? `<p class="mt-1.5 text-[11px] font-medium text-slate-400">+ ${s.divisions[lang].length - 5} more specialized capabilities</p>`
                : ''
            }
          </div>

          <!-- Actions -->
          <div class="mt-7 flex flex-col gap-2.5 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <a href="subsidiary.html?company=${s.slug}"
              class="inline-flex items-center justify-center gap-2 rounded bg-[#0B2342] px-4 py-2.5 text-xs font-semibold tracking-wide text-white transition-colors hover:bg-[#155AA8]">
              ${lang === 'id' ? 'Profil Perusahaan' : 'Explore Company'}
              <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </a>
            <a href="${s.url}" target="_blank" rel="noopener noreferrer"
              class="inline-flex items-center justify-center gap-1.5 rounded border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-[#155AA8] transition-colors hover:border-[#155AA8] hover:bg-[#F3F5F8]">
              ${lang === 'id' ? 'Situs Resmi' : 'Website'}
              <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
              </svg>
            </a>
          </div>
        </div>
      </article>
    `
    ).join('');
  };

  render();
  window.addEventListener('hansai:langchange', render);
}

export function renderIndustryCards(mountId, compact = false) {
  const mount = document.getElementById(mountId);
  if (!mount) return;

  const render = () => {
    const lang = getLang();
    mount.innerHTML = INDUSTRIES.map(
      (ind) => `
      <article data-motion-item
        class="group relative overflow-hidden rounded-lg border border-slate-200/90 bg-white transition-all duration-300 hover:border-[#155AA8]/40 hover:shadow-lg">
        <div class="relative ${compact ? 'h-48' : 'h-64'} overflow-hidden bg-[#0B2342]">
          <img src="${ind.image}" alt="${ind.title[lang]}" loading="lazy"
            class="corporate-img-zoom h-full w-full object-cover" />
          <div class="absolute inset-0 bg-gradient-to-t from-[#080B10]/85 via-[#080B10]/25 to-transparent"></div>
          <span class="absolute top-4 left-4 rounded bg-[#0B2342]/85 px-2.5 py-1 text-[11px] font-bold tracking-[0.14em] text-[#2489D8] backdrop-blur-sm">
            ${ind.code}
          </span>
          <h3 class="absolute bottom-4 left-4 right-4 font-display text-lg font-bold tracking-tight text-white">
            ${ind.title[lang]}
          </h3>
        </div>
        <div class="p-6">
          <p class="text-sm leading-relaxed text-slate-600">${ind.description[lang]}</p>
          <div class="mt-4 flex flex-wrap gap-1.5">
            ${ind.subsidiaries
              .map(
                (name) =>
                  `<span class="rounded bg-[#F3F5F8] px-2.5 py-1 text-[10px] font-semibold tracking-wide text-[#0B2342]">${name}</span>`
              )
              .join('')}
          </div>
        </div>
      </article>
    `
    ).join('');
  };

  render();
  window.addEventListener('hansai:langchange', render);
}
