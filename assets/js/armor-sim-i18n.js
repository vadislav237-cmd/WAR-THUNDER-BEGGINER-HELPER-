/* ==========================================================================
   WT Старт — словарь страницы «Броня-сим» (RU / EN)
   Регистрируется до main.js и armor-sim.js. Статичная разметка переводится
   через data-i18n / data-i18n-html / data-i18n-attr, динамические строки
   игры собираются прямо в armor-sim.js через tr(ru, en).
   ========================================================================== */
(function () {
  'use strict';
  if (!window.WT_I18N) return;

  window.WT_I18N.register({
    ru: {
      common: {
        menu: { open: 'Открыть меню', close: 'Закрыть меню' }
      }
    },

    en: {
      sim: {
        meta: {
          title: 'Armor Sim — armour penetration sandbox | WT Start',
          desc: 'Armor Sim is a browser armour-penetration sandbox inspired by ArmorSim: stack armour plates, pick a shell from the USA, USSR or Germany, and let the calculation decide the outcome.',
          ogTitle: 'Armor Sim — armour penetration sandbox',
          ogDesc: 'Build the armour. Pick a shell. Fire. An interactive mini-game for War Thunder beginners.'
        },
        navCta: 'Back to guide',
        header: { cta: 'Back to guide' },

        hero: {
          eyebrow: 'Game · armour penetration',
          titleHtml: 'Build the armour.<br><span>Pick a shell.</span><br>Fire.',
          lead: 'An armour-penetration sandbox in the spirit of ArmorSim: stack a target out of armour plates, pick a shell from the USA, USSR or Germany — and let the calculation, not the animation, decide the outcome.',
          ctaFire: 'Start firing',
          ctaHow: 'How it works'
        },

        brief: {
          aria: 'The game at a glance',
          kicker: 'Briefing',
          item1Title: '6 shells',
          item1Text: 'full-calibre AP and fin-stabilised APFSDS rounds from three arsenals',
          item2Title: 'Up to 3 plates',
          item2Text: 'steel, aluminium or composite, 10–300 mm thick, 0–75° slope',
          item3Title: '2 modes',
          item3Text: 'a free sandbox plus 5 trials with points and a best score',
          noteHtml: 'A simplified learning model. The original inspiration is <a href="https://store.steampowered.com/app/5159810/ArmorSim/" target="_blank" rel="noopener noreferrer">ArmorSim on Steam <span aria-hidden="true">↗</span></a>.'
        },

        game: { title: 'Armor Sim playing field' },
        modes: { aria: 'Game mode' },
        mode: { sandbox: 'Sandbox', trials: 'Trials' },
        stats: { aria: 'Statistics' },
        stat: { shots: 'Shots', task: 'Task', score: 'Score', best: 'Best' },

        task: {
          kickerInitial: 'Trial 1 of 5',
          next: 'Next task'
        },

        verdict: {
          ready: 'Ready to fire',
          readySub: 'Set up the target and shell'
        },

        scale: {
          100: '100 m',
          1000: '1,000 m',
          2000: '2,000 m',
          800: '800 m'
        },

        canvas: {
          title: 'Shot diagram',
          desc: 'A target made of armour plates'
        },

        legend: { steel: 'steel', alu: 'aluminium', comp: 'composite' },

        side: { aria: 'Shot settings' },
        block: { round: 'Shell', distance: 'Range', target: 'Target' },
        roundMeta: { initial: 'USA · APFSDS' },
        nations: { aria: 'Arsenal' },
        nation: { usa: 'USA', ussr: 'USSR / Russia', germany: 'Germany' },
        rounds: { aria: 'Shells in the selected arsenal' },
        target: { reset: 'Reset', add: 'Add plate' },
        presets: { aria: 'Preset targets' },
        fire: { label: 'Fire' },
        disclaimer: '“Armor Sim” is a simplified learning model built for illustration. It does not reproduce ArmorSim’s calculations and is not suitable for real-world armour assessments.',

        how: {
          kicker: '<b>?</b> Mechanics',
          title: 'How the <span class="accent">shot</span> is calculated',
          sub: 'Six rules the model uses to work through every plate. All numbers are game values and rounded: this is a visual sandbox, not a ballistics laboratory.',
          c1: {
            title: 'Penetration at range',
            text: 'Every shell has two reference figures: penetration at 0 m and at 2000 m. Linear interpolation works between them — the farther the target, the less budget is left.'
          },
          c2: {
            title: 'Angle and effective armour',
            text: 'With a horizontal shot, the plate’s slope from vertical is the impact angle. The effective thickness grows as 1 / cos of the angle and is multiplied by the material factor: steel 1.0, composite 0.8, aluminium 0.6.'
          },
          c3: {
            title: 'Normalisation',
            text: 'A shell does not travel strictly along the normal: a heavy capped full-calibre AP round digs into the armour more and turns towards it. That is why AP gets 4–6° of normalisation, while fin-stabilised APFSDS gets only 1.5–2°.',
            formula: 'θ<sub>eff</sub> = θ − n'
          },
          c4: {
            title: 'Ricochet and overmatch',
            text: 'If the effective angle reaches the shell’s threshold (65–67° for AP, 72–73° for APFSDS), the shot glances away. But a plate thinner than 0.35 of the calibre cannot hold the shell: the impact angle drops while the ricochet threshold rises — that is overmatch.',
            formula: 't &lt; 0.35 · D → +6° to the threshold'
          },
          c5: {
            title: 'Penetration left and velocity',
            text: 'Plates are processed in order: the effective thickness is subtracted from the penetration budget. Not enough — the shell gets stuck in that plate. Through them all — it’s a penetration, and the remaining velocity is the square root of the budget share left.',
            formula: 'v′ = v · √(P<sub>rem</sub> / P)'
          },
          c6: {
            title: 'What’s not modelled',
            text: 'No armour deformation or fracture, no spall, no behind-armour effects, no spaced targets, no explosive or active protection. The animation on the diagram is illustration only: the result is calculated at once, before the first frame.',
            formula: 'no spall, ERA or deformation'
          },
          noteHtml: '<strong>Honest about the simplification.</strong> “Armor Sim” is inspired by the <a href="https://store.steampowered.com/app/5159810/ArmorSim/" target="_blank" rel="noopener noreferrer">ArmorSim sandbox on Steam <span aria-hidden="true">↗</span></a>, but it is not a copy: the original runs numerical terminal-ballistics solvers, materials with hundreds of parameters and target destruction. Here you get six shells, three materials and a transparent formula you can use to learn how to read armour. Ammunition names and characteristics are given for reference only.'
        },

        footer: {
          brand: 'A short and honest guide for those taking their first steps in War Thunder. “Armor Sim” helps you grasp angle, effective armour and shells in plain terms.',
          bottom: '© 2026 WT Start. An unofficial fan site, not affiliated with Gaijin Entertainment. War Thunder is a trademark of Gaijin Entertainment. “Armor Sim” is a fan mini-game inspired by ArmorSim and is not affiliated with its developer; ArmorSim is a trademark of Timerlan Galimov. The numbers in the game are for illustration and are not a guide for real-world calculations.'
        }
      },

      common: {
        skip: 'Skip to content',
        logoHomeAria: 'WT Start — home',
        logoB: 'Start',
        logoSub: 'beginner’s guide',
        navAria: 'Main navigation',
        nav: {
          directions: 'Branches',
          steps: '5 steps',
          basics: 'Cheat sheet',
          checklist: 'Checklist',
          glossary: 'Glossary',
          game: 'Armor Sim',
          start: 'Start here'
        },
        langSwitch: 'Site language',
        menu: { open: 'Open menu', close: 'Close menu' },
        footer: {
          nav: 'Site sections',
          sections: 'Sections',
          steps: '5 steps to your first battle',
          game: 'Armor Sim — play',
          links: 'Useful links',
          official: 'Official website',
          wiki: 'War Thunder Wiki',
          news: 'News and updates',
          armorSim: 'ArmorSim on Steam — the original inspiration',
          up: 'Back to top'
        }
      }
    }
  });
})();
