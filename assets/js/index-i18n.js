/* ==========================================================================
   WT Старт — словарь главной страницы (RU / EN)
   Регистрируется до main.js; статичная разметка переводится через data-i18n,
   динамические строки — через WT_I18N.t('ключ').
   ========================================================================== */
(function () {
  'use strict';
  if (!window.WT_I18N) return;

  window.WT_I18N.register({
    ru: {
      common: {
        menu: { open: 'Открыть меню', close: 'Закрыть меню' }
      },
      progress: {
        ringAria: 'Пройдено {percent} процентов чек-листа',
        pillAria: 'Прогресс чек-листа: {done} из {total}',
        msg: {
          empty: 'Отмечай шаги — прогресс сохранится в браузере.',
          complete: 'Готов к первому бою! Чек-лист пройден.',
          partial: 'Пройдено {done} из {total} шагов. Продолжай в том же духе!'
        }
      },
      checklist: {
        hint: {
          empty: 'Начни с любого пункта — лучше с первого.',
          complete: 'Все шаги позади. Пора в ангар!',
          one: 'Остался последний шаг!',
          left: 'Осталось {left} {word}. Ты справишься.'
        }
      },
      glossary: {
        countTotal: '{n} {word}',
        countFound: 'Найдено: {n} {word}'
      },
      tip: {
        slideAria: '{n} из {total}',
        dotAria: 'Совет {n} из {total}',
        pauseAria: 'Остановить смену советов',
        resumeAria: 'Включить смену советов',
        status: 'Совет {n} из {total}: {text}'
      },
      toast: {
        checklistComplete: 'Чек-лист пройден. Удачи в первом бою!',
        checklistReset: 'Прогресс чек-листа сброшен.',
        saved: 'Чек-лист сохранён в файл wt-start-checklist.txt',
        saveFailed: 'Не удалось сохранить файл. Попробуй ещё раз.'
      },
      confirm: {
        resetText: 'Сбросить прогресс чек-листа? Отметки будут удалены.'
      },
      download: {
        title: 'WT СТАРТ — чек-лист новичка',
        progress: 'Прогресс: {done} из {total}',
        tip: 'Совет: один бой — один вывод. Удачи в ангаре!'
      }
    },

    en: {
      meta: {
        title: 'WT Start — a beginner’s guide to War Thunder',
        desc: 'A clear War Thunder guide for beginners: where to start, which branch to pick, what to shoot, how to set up your crew, and how not to waste Silver Lions.',
        ogTitle: 'WT Start — a beginner’s guide to War Thunder',
        ogDesc: 'First battles without panic: five steps, a cheat sheet, a checklist and a beginner’s glossary.'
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
        start: 'Start',
        langSwitch: 'Site language',
        logoTopAria: 'WT Start — back to top',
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
      },
      hero: {
        imgAlt: 'An infantry fighting vehicle emerging from a misty forest with a fire glowing behind it',
        eyebrow: 'Beginner’s guide · 2026',
        titleHtml: 'First battles —<br><span>without panic.</span>',
        lead: 'A short path from “where do I press?” to confident kills. No heavy jargon, no wasted spending and no tilt after your first battle.',
        ctaStart: 'Where to start',
        ctaChecklist: 'Beginner checklist',
        statsAria: 'Guide at a glance',
        stat: {
          directions: 'branches',
          steps: 'steps to battle',
          reading: 'minutes to read'
        }
      },
      side: {
        aria: 'Your progress and tip of the day'
      },
      progress: {
        overline: 'Your start',
        doneLabel: 'done',
        title: 'First battles checklist',
        link: 'Open the checklist',
        msg: {
          empty: 'Tick off steps — your progress is saved in the browser.',
          complete: 'Ready for your first battle! Checklist complete.',
          partial: 'Completed {done} of {total} steps. Keep it up!'
        },
        ringAria: 'Checklist {percent} percent complete',
        pillAria: 'Checklist progress: {done} of {total}'
      },
      tip: {
        role: 'carousel',
        regionAria: 'Tip of the day',
        slideRole: 'slide',
        tag: 'Tip of the day',
        slideAria: '{n} of {total}',
        dotAria: 'Tip {n} of {total}',
        prevAria: 'Previous tip',
        nextAria: 'Next tip',
        dotsAria: 'Choose a tip',
        pauseAria: 'Pause tips rotation',
        resumeAria: 'Resume tips rotation',
        status: 'Tip {n} of {total}: {text}',
        '1': {
          alt: 'A MiG-29 fighter in flight',
          text: 'Don’t chase top-tier vehicles. One branch researched to the end is worth more than five abandoned ones.',
          link: 'Choose a branch'
        },
        '2': {
          alt: 'A tank drives over rocky ground with mountains and mist behind it',
          text: 'A flat angle is a gift to an enemy shell. Angle your hull and stay behind cover.',
          link: 'Try it in Armor Sim'
        },
        '3': {
          alt: 'A formation of fighter jets flying over mountains at sunset',
          text: 'A plane without speed and altitude is an easy target. Watch your energy, not just your gunsight.',
          link: 'More about aviation'
        },
        '4': {
          alt: 'A battleship cutting through a stormy sea',
          text: 'Don’t waste shots on distant targets. Learn to read the range first — a well-timed salvo hits harder.',
          link: 'Shell cheat sheet'
        },
        '5': {
          alt: 'A tank firing its main gun with an explosion in the background',
          text: 'One honest battle review is worth ten blind battles. Open the replay and find out where you were spotted.',
          link: 'Five steps to battle'
        },
        '6': {
          alt: 'An infantry fighting vehicle emerging from a misty forest with a fire glowing behind it',
          text: 'Repair kit and fire extinguisher first, new vehicles later. Reserve vehicles are cheap to repair and forgiving of mistakes.',
          link: 'Open the checklist'
        },
        '7': {
          alt: 'An M1 Abrams tank with a crew member in the hatch moving along rocky terrain',
          text: 'Fired a shot? Don’t stay put — change position. The enemy has already seen the flash and is aiming at you.',
          link: 'Open the checklist'
        },
        '8': {
          alt: 'An M1A1 Abrams tank laying a smoke screen in the desert',
          text: 'Smoke is your ally: it breaks the enemy’s line of sight and buys you time to get out of fire.',
          link: 'Armor cheat sheet'
        }
      },
      directions: {
        kicker: '<b>01</b> Branch',
        titleHtml: 'Where will you have <span class="accent">more fun?</span>',
        sub: 'Three big worlds in one game. Switch the tabs and pick whatever appeals to you — you can try the rest later.',
        tabsAria: 'Game branches',
        nationLabel: 'Starting nation',
        cta: 'Build your first lineup',
        metricsAria: 'Branch characteristics',
        metric: {
          barrier: 'Entry barrier',
          tempo: 'Pace',
          tactics: 'Tactics'
        },
        ground: {
          tabTitle: 'Ground vehicles',
          tabSub: 'Tanks, SPGs, AA guns',
          imgAlt: 'A tank drives over rocky ground with mountains and mist behind it',
          chip: 'Start: low barrier',
          caption: 'Angle. Cover. Patience.',
          kicker: 'A genre classic',
          title: 'Tanks: an easy start and fast progress',
          desc: 'Ground battles are the most popular way into the game. There are more vehicles here than anywhere else, the goal is clear — capture points and destroy the enemy — and mistakes at low ranks cost almost nothing.',
          tick1: 'Start with Rank I reserves and a single nation: the USSR or the USA.',
          tick2: 'Stick to cover and don’t roll out into an open field alone.',
          tick3: 'Unlock the repair kit and fire extinguisher first — then think about new vehicles.',
          m1: 'Low',
          m2: 'Medium',
          m3: 'Position wins',
          nation: 'USSR or USA'
        },
        air: {
          tabTitle: 'Aviation',
          tabSub: 'Fighters and strike aircraft',
          imgAlt: 'A formation of fighter jets flying over mountains at sunset',
          chip: 'Start: medium barrier',
          caption: 'Altitude. Speed. Angle of attack.',
          kicker: 'If you crave speed',
          title: 'Aviation: feel the speed and altitude',
          desc: 'Aircraft forgive fewer mistakes, but they deliver the most spectacular battles. Start with Arcade Battles: aiming is easier there, and markers help you keep track of the enemy.',
          tick1: 'First sorties in reserves: don’t rush to buy premium aircraft.',
          tick2: 'Watch your altitude and speed: a plane with no energy is an easy target.',
          tick3: 'Learn to shoot in Arcade; learn to read the situation and stay alive in Realistic.',
          m1: 'Medium',
          m2: 'High',
          m3: 'Altitude wins',
          nation: 'USSR, USA or Germany'
        },
        naval: {
          tabTitle: 'Fleet',
          tabSub: 'Boats, destroyers, battleships',
          imgAlt: 'A battleship cutting through a stormy sea',
          chip: 'Start: medium barrier',
          caption: 'Heading. Range. Salvo.',
          kicker: 'For those who love scale',
          title: 'Fleet: big battles at a calmer pace',
          desc: 'Destroyers, cruisers and battleships play differently: heading, range and patience matter more here. But a main-calibre salvo hitting a target on the far side of the map stays with you for a long time.',
          tick1: 'Start with small boats and destroyers of Ranks I–II.',
          tick2: 'Watch your heading: a broadside at a right angle is the most vulnerable.',
          tick3: 'Don’t waste shells on distant targets — learn to read the range.',
          m1: 'Medium',
          m2: 'Calm',
          m3: 'Heading wins',
          nation: 'USA, USSR or Japan'
        }
      },
      steps: {
        kicker: '<b>02</b> The plan',
        titleHtml: 'Five steps to your <span class="accent">first battle</span>',
        sub: 'You don’t have to learn everything at once. Follow this short route and your first sortie or tank outing will stop being stressful.',
        collapse: 'Collapse',
        hint: '<kbd>Esc</kbd> — close',
        s1: {
          time: '15 minutes',
          title: 'Complete the tutorial',
          short: 'Don’t skip training missions: they explain the gunsight, repairs and controls better than any guide.',
          detail: 'Training missions and the test drive in the hangar show you how to aim, repair and put out fires. Nobody interferes or drains your resources there, and you can revisit any forgotten mechanic at any time. Those 15 minutes save hours in your first battles.'
        },
        s2: {
          time: '1 branch',
          title: 'Pick one nation',
          short: 'Don’t spread yourself across everything. Take the USA, USSR or Germany and go down one branch — progress is faster that way.',
          detail: 'The USA, USSR and Germany are the easiest nations to start with: their branches are clear and they have plenty of vehicles. Pick one branch and work through it instead of buying everything in sight. Before buying a higher-tier vehicle, take it for a test drive.'
        },
        s3: {
          time: '5 minutes',
          title: 'Set up your controls',
          short: 'Aim sensitivity, repair, fire extinguisher and binoculars should be within easy reach — check your keys before the battle.',
          detail: 'Make sure repair, fire extinguisher, binoculars and the gunsight don’t need awkward key combos: by default repair is holding F. If a key feels wrong, rebind it. Tune your aim sensitivity so the turret doesn’t “float”.'
        },
        s4: {
          time: 'Rank I',
          title: 'Play reserves',
          short: 'Your first battles are on free Rank I vehicles. They forgive mistakes and won’t empty your wallet.',
          detail: 'Reserves are free Rank I vehicles: you don’t spend Silver Lions to buy them, and repairs are cheap. Low-BR battles are calmer and mistakes are forgiven more readily. Don’t rush to buy higher-tier vehicles until you’ve learned to use cover and read the map.'
        },
        s5: {
          time: 'after battle',
          title: 'Review one battle',
          short: 'Watch the replay: where were you spotted and what were you shooting at? One honest review is worth ten blind battles.',
          detail: 'After a battle, open the replay and find the one moment that decided the outcome: where you were spotted, what you were shooting at, why you ended up in the open. Pick one mistake and watch out for it in your next battle. One honest review is more useful than ten battles on autopilot.'
        }
      },
      basics: {
        kicker: '<b>03</b> Cheat sheet',
        titleHtml: 'The essentials you need <span class="accent">in battle</span>',
        sub: 'Armour, shells, crew and economy — briefly and without the boredom. This is enough not to feel lost in your first battles.',
        armor: {
          tag: 'Armour',
          title: 'Angle matters more than thickness',
          text: 'A flat angle is a gift to an enemy shell. Angle your hull or hide it behind cover: effective armour goes up and the chance of penetration goes down.',
          chip1: 'don’t show your side',
          chip2: 'play from cover',
          cta: 'Try it in Armor Sim',
          photoAlt: 'An M1A1 Abrams tank in the desert, front view, two crew members in the hatches',
          photoCaption: 'M1A1 Abrams · front view'
        },
        ammo: {
          tag: 'Shells',
          title: 'What should I shoot?',
          chipsAria: 'Shell types',
          note: 'Shell names and stats differ between nations — always check the card in the hangar.',
          ap: {
            chipStrong: 'AP',
            chipSub: 'armour-piercing',
            badge: 'AP',
            title: 'The all-round default choice',
            text: 'A good armour-piercing shell handles most beginner situations. Check penetration and damage on the shell card in the hangar.',
            tip: '<b>Tip:</b> aim for the sides, turret and hatches, not the front.'
          },
          apds: {
            chipStrong: 'APDS',
            chipSub: 'sub-calibre',
            badge: 'APDS',
            title: 'More penetration — less damage',
            text: 'Sub-calibre shells are handy against well-armoured targets. Post-penetration damage is often lower, so aim for modules and crew.',
            tip: '<b>Tip:</b> take 2–3 of these shells, not a full ammo load.'
          },
          he: {
            chipStrong: 'HE / HEAT',
            chipSub: 'high-explosive / shaped-charge',
            badge: 'HE',
            title: 'Against light targets and open tops',
            text: 'HE works great against light vehicles and open-topped vehicles. HEAT (shaped-charge) penetrates armour without screens, but struggles with slopes, mesh screens and spaced armour.',
            tip: '<b>Tip:</b> don’t fire HEAT at spaced or screened targets.'
          }
        },
        crew: {
          tag: 'Crew',
          title: 'Crew matters more than armour',
          text: 'Reload, aiming and survivability come first. A good crew is often more useful than an extra millimetre of armour.'
        },
        economy: {
          tag: 'Economy',
          title: 'Silver rewards planning',
          text: 'Don’t buy everything in sight and don’t chase premium on day one. Reserves are cheap to repair, and premium only speeds up research.'
        },
        position: {
          tag: 'Positioning',
          title: 'The minimap is your second gunsight',
          text: 'Watch where allies are moving and where the enemy disappeared. Solo trips to the middle of the map usually end back in the hangar.'
        }
      },
      checklist: {
        kicker: '<b>04</b> Checklist',
        titleHtml: 'Your first battle — <span class="accent">step by step</span>',
        sub: 'Tick off items as you complete them. Progress is saved in your browser — you can come back to the list later.',
        progressLabel: 'Your progress',
        barAria: 'Checklist steps completed',
        download: 'Download checklist',
        reset: 'Reset',
        hint: {
          empty: 'Start with any item — better yet, the first one.',
          complete: 'All steps are behind you. Time to hit the hangar!',
          one: 'Only one step left!',
          left: '{left} {word} left. You got this.'
        },
        t1: {
          title: 'Complete the tutorial',
          note: '15 minutes that will save you hours.'
        },
        t2: {
          title: 'Pick your nation and branch',
          note: 'One goal instead of ten — noticeably faster progress.'
        },
        t3: {
          title: 'Set up controls to suit you',
          note: 'Gunsight, repair, fire extinguisher and binoculars on comfortable keys.'
        },
        t4: {
          title: 'Build a lineup of vehicles with a close BR',
          note: '2–3 vehicles so you don’t drop out of the battle or face vehicles above your BR.'
        },
        t5: {
          title: 'Check your shells and repair kit',
          note: 'AP by default, repair kit and fire extinguisher first in research.'
        },
        t6: {
          title: 'Play 3 calm battles',
          note: 'No “crush everyone” goal. Just get used to the gunsight and the map.'
        },
        t7: {
          title: 'Watch a replay of one battle',
          note: 'Find one mistake — and don’t repeat it next battle.'
        },
        t8: {
          title: 'Don’t buy premium vehicles right away',
          note: 'First figure out if you enjoy the branch. Premium isn’t going anywhere.'
        }
      },
      glossary: {
        kicker: '<b>05</b> Glossary',
        titleHtml: 'The slang you’ll hear <span class="accent">at every turn</span>',
        sub: 'Short explanations without the wiki. Start typing a word — the list filters itself.',
        searchSr: 'Search the glossary',
        placeholder: 'Find a term: BR, angling, shell…',
        clearAria: 'Clear search',
        countTotal: '{n} {word}',
        countFound: 'Found: {n} {word}',
        emptyTitle: 'Nothing found',
        emptyText: 'Try another word — for example, “BR”, “angling” or “shell”.',
        reset: 'Reset search',
        terms: {
          br: {
            term: 'BR',
            full: 'Battle Rating',
            text: 'A number attached to a vehicle that determines which opponents it faces. The higher the BR, the tougher the opposition and the more demanding the battle.'
          },
          modes: {
            term: 'AB / RB / SB',
            full: 'Battle modes',
            text: 'Arcade, Realistic and Simulator. Arcade has simpler mechanics and faster battles, RB has more tactics, and SB offers the strictest control.'
          },
          ammo: {
            term: 'AP / APDS / HE / HEAT',
            full: 'Shell types',
            text: 'Armour-piercing, sub-calibre, high-explosive and shaped-charge. Check which shell is selected before the battle starts.'
          },
          angling: {
            term: 'Angling',
            full: 'Hull positioning',
            text: 'Turning your hull at an angle to the enemy. It increases effective armour and the chance of a ricochet — but don’t overdo it, or you’ll expose your side.'
          },
          depression: {
            term: 'Gun depression',
            full: 'Vertical gun angles',
            text: 'How far down or up the gun can point. With poor depression a tank can’t always shoot down from a ridge.'
          },
          lineup: {
            term: 'Lineup',
            full: 'Vehicle set',
            text: 'The vehicles placed in your crew slots for a battle. Build your lineup from vehicles with a close BR so you don’t end up as a punching bag.'
          },
          reserve: {
            term: 'Reserve',
            full: 'Basic vehicles',
            text: 'Free Rank I vehicles. A good start and a way to learn the mechanics without extra spending.'
          },
          repair: {
            term: 'Repair kit & fire extinguisher',
            full: 'Survivability modules',
            text: 'They let you repair your vehicle and put out fires right in battle. Prioritise them when researching — they save you more often than a new gun.'
          },
          currency: {
            term: 'Lions and Eagles',
            full: 'Silver and Golden',
            text: 'Silver Lions are the main currency for repairs and purchases. Golden Eagles are premium currency; a beginner doesn’t need them.'
          },
          rp: {
            term: 'RP',
            full: 'Research Points',
            text: 'They unlock new vehicles. Research one vehicle at a time to reach your goal faster instead of standing still.'
          }
        }
      },
      closing: {
        kicker: '<b>06</b> The golden rule',
        titleHtml: 'Survive first —<br><span class="accent">then shoot.</span>',
        text: 'Experience in War Thunder grows not from the number of battles, but from the number of conclusions you draw after them. One battle — one takeaway.',
        ctaChecklist: 'Open the checklist',
        ctaUp: 'Back to top',
        imgAlt: 'Heavy tanks firing under a stormy sky'
      },
      index: {
        footer: {
          brand: 'A short and honest guide for those taking their first steps in War Thunder. No fluff, no heavy jargon and no “just buy premium” advice.',
          bottom: '© 2026 WT Start. Unofficial fan site, not affiliated with Gaijin Entertainment. War Thunder is a trademark of Gaijin Entertainment. Illustrations come from official game materials and belong to their respective owners; tank photos are in the public domain (U.S. Air Force and U.S. Army).'
        }
      },
      dialog: {
        title: 'Reset progress?',
        text: 'All checklist marks will be removed. This action cannot be undone.',
        cancel: 'Keep my progress',
        confirm: 'Reset'
      },
      confirm: {
        resetText: 'Reset checklist progress? All marks will be deleted.'
      },
      toast: {
        checklistComplete: 'Checklist complete. Good luck in your first battle!',
        checklistReset: 'Checklist progress reset.',
        saved: 'Checklist saved to wt-start-checklist.txt',
        saveFailed: 'Could not save the file. Please try again.'
      },
      download: {
        title: 'WT START — beginner checklist',
        progress: 'Progress: {done} of {total}',
        tip: 'Tip: one battle, one takeaway. Good luck in the hangar!'
      }
    }
  });
})();
