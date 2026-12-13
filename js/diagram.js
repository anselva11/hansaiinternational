import { ECOSYSTEM_NODES, SUBSIDIARIES } from './data.js';
import { getLang } from './layout.js';
import { animate } from './vendor/framer-motion.js';

export function renderEcosystemDiagram(mountId) {
  const mount = document.getElementById(mountId);
  if (!mount) return;

  let activeId = ECOSYSTEM_NODES[0].id;

  const render = () => {
    const lang = getLang();
    const activeNode = ECOSYSTEM_NODES.find((n) => n.id === activeId) || ECOSYSTEM_NODES[0];
    const sub = SUBSIDIARIES.find((s) => s.slug === activeNode.id);

    // 5 positions around a clean architectural circle (viewBox 0 0 600 480, center 300, 240)
    const cx = 300;
    const cy = 240;
    const radius = 162;
    const anglesDeg = [-90, -18, 54, 126, 198];

    const nodePositions = ECOSYSTEM_NODES.map((node, idx) => {
      const rad = (anglesDeg[idx] * Math.PI) / 180;
      return {
        ...node,
        x: Math.round(cx + radius * Math.cos(rad)),
        y: Math.round(cy + radius * Math.sin(rad))
      };
    });

    // Build connecting ring lines + spoke lines
    const spokeLines = nodePositions
      .map((n) => {
        const isActive = n.id === activeId;
        return `
          <line x1="${cx}" y1="${cy}" x2="${n.x}" y2="${n.y}"
            stroke="${isActive ? '#2489D8' : 'rgba(255,255,255,0.16)'}"
            stroke-width="${isActive ? '2.5' : '1'}"
            stroke-dasharray="${isActive ? 'none' : '4 4'}" />
        `;
      })
      .join('');

    const ringEdges = nodePositions
      .map((n, i) => {
        const next = nodePositions[(i + 1) % nodePositions.length];
        const touchesActive = n.id === activeId || next.id === activeId;
        return `
          <line x1="${n.x}" y1="${n.y}" x2="${next.x}" y2="${next.y}"
            stroke="${touchesActive ? 'rgba(36,137,216,0.55)' : 'rgba(255,255,255,0.1)'}"
            stroke-width="${touchesActive ? '1.5' : '1'}" />
        `;
      })
      .join('');

    const nodeButtons = nodePositions
      .map((n) => {
        const isActive = n.id === activeId;
        const leftPct = (n.x / 600) * 100;
        const topPct = (n.y / 480) * 100;
        return `
          <button type="button" data-eco-node="${n.id}"
            style="left: ${leftPct}%; top: ${topPct}%;"
            class="absolute -translate-x-1/2 -translate-y-1/2 group/eco w-36 sm:w-44 rounded-lg border px-3 py-2.5 text-left transition-all duration-300 cursor-pointer ${
              isActive
                ? 'border-[#2489D8] bg-[#155AA8] text-white shadow-xl shadow-[#155AA8]/30 scale-[1.03] z-20'
                : 'border-white/15 bg-[#0B2342]/95 text-slate-200 hover:border-[#2489D8]/70 hover:bg-[#113058] z-10'
            }"
            aria-pressed="${isActive}">
            <div class="flex items-center justify-between gap-1">
              <span class="text-[10px] font-bold tracking-widest ${isActive ? 'text-blue-200' : 'text-[#2489D8]'}">${n.code}</span>
              <span class="h-1.5 w-1.5 rounded-full ${isActive ? 'bg-white' : 'bg-[#2489D8]/60'}"></span>
            </div>
            <p class="mt-0.5 text-[11px] font-bold leading-tight tracking-wide">${n.name}</p>
            <p class="mt-0.5 text-[10px] leading-tight ${isActive ? 'text-blue-100' : 'text-slate-400'}">${n.role[lang]}</p>
          </button>
        `;
      })
      .join('');

    mount.innerHTML = `
      <div class="grid grid-cols-1 gap-10 lg:grid-cols-12 items-center">
        <!-- Interactive Orbit Diagram -->
        <div class="lg:col-span-7">
          <div class="relative mx-auto w-full max-w-[600px] aspect-[5/4] rounded-xl border border-white/10 bg-[#080B10]/60 overflow-hidden">
            <svg viewBox="0 0 600 480" class="h-full w-full" aria-hidden="true">
              <circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1" />
              <circle cx="${cx}" cy="${cy}" r="90" fill="none" stroke="rgba(36,137,216,0.15)" stroke-width="1" />
              ${ringEdges}
              ${spokeLines}
            </svg>

            <!-- Central Holding Core -->
            <div style="left: 50%; top: 50%;"
              class="absolute -translate-x-1/2 -translate-y-1/2 z-10 flex h-28 w-28 sm:h-32 sm:w-32 flex-col items-center justify-center rounded-full border border-[#2489D8]/50 bg-[#0B2342] text-center shadow-2xl">
              <img src="assets/brand/globe-emblem.png" alt="HANSAI Emblem" class="h-10 w-10 object-contain mb-1" />
              <span class="text-[10px] font-bold tracking-[0.14em] text-white">HANSAI</span>
              <span class="text-[8px] uppercase tracking-[0.12em] text-[#2489D8]">HOLDING GROUP</span>
            </div>

            <!-- Five Subsidiary Nodes -->
            ${nodeButtons}
          </div>
          <p class="mt-3 text-center text-[11px] text-slate-400">
            ${lang === 'id' ? 'Klik setiap entitas untuk meninjau peran industri komplementernya' : 'Select any operating company to inspect its complementary industry role'}
          </p>
        </div>

        <!-- Selected Node Detail Card -->
        <div class="lg:col-span-5">
          <div id="eco-detail-panel" class="rounded-xl border border-white/15 bg-white/5 p-7 sm:p-8 backdrop-blur-sm">
            <div class="flex items-center justify-between border-b border-white/10 pb-4">
              <span class="text-xs font-bold uppercase tracking-[0.16em] text-[#2489D8]">
                ${lang === 'id' ? 'Entitas Terfokus' : 'Selected Capability'} · ${activeNode.code}
              </span>
              <span class="rounded border border-white/15 px-2.5 py-0.5 text-[10px] font-medium text-slate-300">
                ${activeNode.role[lang]}
              </span>
            </div>

            <h3 class="mt-5 font-display text-2xl font-bold tracking-tight text-white">
              ${activeNode.name}
            </h3>

            <p class="mt-4 text-sm leading-relaxed text-slate-300">
              ${activeNode.complement[lang]}
            </p>

            ${
              sub
                ? `
              <div class="mt-6 border-t border-white/10 pt-5">
                <p class="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400 mb-3">
                  ${sub.divisionsLabel[lang]}
                </p>
                <div class="flex flex-wrap gap-2">
                  ${sub.divisions[lang]
                    .slice(0, 5)
                    .map(
                      (d) =>
                        `<span class="rounded bg-white/10 px-2.5 py-1 text-[11px] text-slate-200">${d}</span>`
                    )
                    .join('')}
                </div>
              </div>
              <div class="mt-7 flex flex-wrap items-center gap-3">
                <a href="subsidiary.html?company=${sub.slug}"
                  class="inline-flex items-center gap-2 rounded bg-[#155AA8] px-4 py-2.5 text-xs font-semibold tracking-wide text-white transition-colors hover:bg-[#2489D8]">
                  ${lang === 'id' ? 'Profil Anak Perusahaan' : 'Subsidiary Overview'}
                </a>
                <a href="${sub.url}" target="_blank" rel="noopener noreferrer"
                  class="inline-flex items-center gap-1.5 rounded border border-white/25 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:border-white hover:bg-white/10">
                  ${lang === 'id' ? 'Situs Resmi' : 'Official Website'} ↗
                </a>
              </div>
            `
                : ''
            }
          </div>

          <div class="mt-5 space-y-2 border-l-2 border-[#2489D8] pl-4">
            ${ECOSYSTEM_NODES.map(
              (n) => `
              <button type="button" data-eco-list="${n.id}"
                class="block w-full text-left text-xs transition-colors cursor-pointer ${
                  n.id === activeId ? 'font-semibold text-white' : 'text-slate-400 hover:text-slate-200'
                }">
                <span class="text-[#2489D8] font-semibold mr-1.5">${n.code}</span> ${n.name} — ${n.role[lang]}
              </button>
            `
            ).join('')}
          </div>
        </div>
      </div>
    `;

    mount.querySelectorAll('[data-eco-node], [data-eco-list]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextId = btn.getAttribute('data-eco-node') || btn.getAttribute('data-eco-list');
        if (nextId && nextId !== activeId) {
          activeId = nextId;
          render();
          const detail = document.getElementById('eco-detail-panel');
          if (detail) {
            animate(detail, { opacity: [0.65, 1], y: [8, 0] }, { duration: 0.28, easing: [0.22, 1, 0.36, 1] });
          }
        }
      });
    });
  };

  render();
  window.addEventListener('hansai:langchange', render);
}
