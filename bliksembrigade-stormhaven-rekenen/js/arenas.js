// Arena's zijn enkel gegevens. Elke helft wordt gespiegeld, zodat beide ploegen gelijkwaardig starten.
(function (BB) {
  'use strict';
  const B = 2000;
  BB.WERELD = { b: B, h: 1000, water: 890 };

  const spiegelPunt = ([x, y]) => [B - x, y];
  const spiegel = s => ({
    ...s,
    ...(s.punten ? { punten: s.punten.map(spiegelPunt) } : { x: B - s.x - s.b, tint: (s.tint || 0) + 2 }),
    ...(s.ramen && { ramen: s.ramen.map(([x, y, b, h]) => [B - x - b, y, b, h]) })
  });

  // Vlaamse trapgevel; elke trede (24 px) is met een sprong haalbaar.
  function trapgevel(x, b, muur, nok, grond) {
    const links = [[x, grond], [x, muur]];
    for (let px = x, y = muur; y - 24 >= nok; y -= 24) { px += 22; links.push([px, y], [px, y - 24]); }
    return [...links, ...links.map(([px, y]) => [2 * x + b - px, y]).reverse()];
  }

  const arena = (id, naam, tekst, { helft, midden, achter, starts }) => ({
    id, naam, tekst,
    stukken: [...helft, ...helft.map(spiegel), ...midden],   // vast terrein
    achter: [...achter, ...achter.map(spiegel)],             // enkel decor, geen botsing
    starts: [starts, starts.map(spiegelPunt)]
  });

  BB.ARENAS = [
    arena('dok17', 'Dok 17', 'Lage steigers en open schietlijnen', {
      helft: [
        { soort: 'ponton', punten: [[70, 760], [800, 760], [778, 965], [112, 965]] },
        { soort: 'schroot', punten: [[70, 760], [84, 722], [118, 706], [150, 712], [150, 760]] },
        { soort: 'container', x: 150, y: 704, b: 120, h: 56, tint: 0 },
        { soort: 'krat', x: 460, y: 730, b: 60, h: 30 },
        { soort: 'krat', x: 650, y: 710, b: 40, h: 50 },
        { soort: 'steiger', x: 560, y: 700, b: 230, h: 10 }
      ],
      midden: [
        { soort: 'ponton', punten: [[880, 790], [1120, 790], [1098, 965], [902, 965]] },
        { soort: 'schroot', punten: [[938, 790], [972, 752], [1028, 752], [1062, 790]] }
      ],
      achter: [
        { soort: 'mast', x: 330, y: 470, b: 22, h: 290 },
        { soort: 'balk', x: 250, y: 470, b: 182, h: 16 },
        { soort: 'kabel', x: 268, y: 486, b: 2, h: 70 }
      ],
      starts: [[210, 704], [400, 760], [620, 700]]
    }),
    arena('kraanwerf', 'De Kraanwerf', 'Hoge platforms en beschutte routes', {
      helft: [
        { soort: 'ponton', punten: [[60, 780], [860, 780], [838, 965], [102, 965]] },
        { soort: 'container', x: 130, y: 724, b: 120, h: 56, tint: 1 },
        { soort: 'container', x: 250, y: 724, b: 120, h: 56, tint: 2 },
        { soort: 'container', x: 130, y: 668, b: 120, h: 56, tint: 0 },
        { soort: 'krat', x: 130, y: 612, b: 56, h: 56 },
        { soort: 'steiger', x: 186, y: 556, b: 290, h: 14 },
        { soort: 'krat', x: 400, y: 500, b: 56, h: 56 },
        { soort: 'steiger', x: 456, y: 444, b: 354, h: 14 },
        { soort: 'krat', x: 440, y: 724, b: 56, h: 56 },
        { soort: 'krat', x: 740, y: 704, b: 20, h: 76 },
        { soort: 'steiger', x: 560, y: 690, b: 200, h: 14 }
      ],
      midden: [
        { soort: 'schip', punten: [[900, 740], [1100, 740], [1076, 965], [924, 965]] },
        { soort: 'opbouw', x: 960, y: 684, b: 80, h: 56 },
        { soort: 'steiger', x: 900, y: 484, b: 200, h: 14 }
      ],
      achter: [
        { soort: 'mast', x: 500, y: 150, b: 40, h: 630 },
        { soort: 'balk', x: 420, y: 150, b: 580, h: 24 },
        { soort: 'kabel', x: 790, y: 174, b: 2, h: 270 },
        { soort: 'kabel', x: 916, y: 174, b: 2, h: 310 },
        { soort: 'kabel', x: 440, y: 174, b: 2, h: 326 }
      ],
      starts: [[300, 556], [650, 780], [640, 444]]
    }),
    arena('brugge', 'Brugge', 'Trapgevels rond het Belfort', {
      helft: [
        { soort: 'natuursteen', punten: [[60, 770], [850, 770], [850, 965], [60, 965]] },
        { soort: 'baksteen', punten: trapgevel(150, 180, 650, 578, 770), ramen: [[172, 672, 24, 34], [228, 672, 24, 34], [284, 672, 24, 34], [228, 610, 24, 34], [172, 724, 24, 34], [284, 724, 24, 34]] },
        { soort: 'krat', x: 330, y: 714, b: 56, h: 56 },
        { soort: 'krat', x: 464, y: 714, b: 56, h: 56 },
        { soort: 'baksteen', punten: trapgevel(520, 180, 670, 598, 770), ramen: [[542, 690, 24, 34], [598, 690, 24, 34], [654, 690, 24, 34], [598, 630, 24, 34]] }
      ],
      midden: [
        { soort: 'natuursteen', punten: [[880, 770], [1120, 770], [1120, 965], [880, 965]] },
        { soort: 'baksteen', punten: [[900, 770], [900, 704], [1100, 704], [1100, 770]], ramen: [[914, 720, 18, 30], [944, 720, 18, 30], [1038, 720, 18, 30], [1068, 720, 18, 30]] },
        { soort: 'baksteen', punten: [[955, 704], [955, 440], [1045, 440], [1045, 704], [1026, 704], [1026, 655], [1012, 640], [988, 640], [974, 655], [974, 704]],
          ramen: [[972, 570, 16, 46], [1012, 570, 16, 46]], klok: [1000, 500, 24] },
        { soort: 'natuursteen', punten: [[955, 440], [955, 418], [963, 404], [971, 418], [971, 424], [974, 424], [974, 330], [982, 312], [990, 330], [1010, 330], [1018, 312], [1026, 330], [1026, 424], [1029, 424], [1029, 418], [1037, 404], [1045, 418], [1045, 440]],
          ramen: [[984, 346, 12, 62], [1004, 346, 12, 62]] }
      ],
      achter: [{ soort: 'muur', x: 974, y: 640, b: 26, h: 64 }],
      starts: [[240, 578], [425, 770], [610, 598]]
    }),
    arena('londen', 'Londen', 'Tower Bridge: loop over de hangkettingen', {
      helft: [
        { soort: 'natuursteen', x: 40, y: 730, b: 920, h: 20 },
        { soort: 'natuursteen', x: 40, y: 750, b: 110, h: 215 },
        { soort: 'natuursteen', x: 560, y: 750, b: 140, h: 215 },
        { soort: 'natuursteen', punten: [[575, 730], [575, 556], [685, 556], [685, 730], [656, 730], [656, 672], [642, 658], [618, 658], [604, 672], [604, 730]], ramen: [[588, 580, 16, 40], [622, 580, 16, 40], [656, 580, 16, 40]] },
        { soort: 'natuursteen', punten: [[572, 500], [572, 392], [582, 370], [592, 392], [592, 410], [606, 410], [630, 326], [654, 410], [668, 410], [668, 392], [678, 370], [688, 392], [688, 500]], ramen: [[590, 432, 16, 46], [622, 432, 16, 46], [654, 432, 16, 46]] },
        { soort: 'ijzer', punten: [[110, 730], [250, 712], [400, 668], [500, 616], [575, 556], [575, 572], [500, 632], [400, 684], [250, 728], [110, 746]] },
        { soort: 'steiger', x: 685, y: 556, b: 315, h: 14 }
      ],
      midden: [],
      achter: [{ soort: 'muur', x: 578, y: 500, b: 104, h: 56 }, { soort: 'muur', x: 604, y: 658, b: 52, h: 72 },
        { soort: 'kabel', x: 250, y: 720, b: 2, h: 10 }, { soort: 'kabel', x: 400, y: 676, b: 2, h: 54 }, { soort: 'kabel', x: 500, y: 624, b: 2, h: 106 }],
      starts: [[300, 695], [500, 730], [820, 556]]
    }),
    arena('parijs', 'Parijs', 'Beklim de poten van de Eiffeltoren', {
      helft: [
        { soort: 'natuursteen', punten: [[60, 770], [700, 770], [700, 965], [60, 965]] },
        { soort: 'gevel', x: 140, y: 650, b: 240, h: 120, ramen: [[158, 668, 20, 36], [204, 668, 20, 36], [250, 668, 20, 36], [296, 668, 20, 36], [342, 668, 20, 36], [158, 722, 20, 40], [204, 722, 20, 40], [296, 722, 20, 40], [342, 722, 20, 40]] },
        { soort: 'zink', punten: [[140, 650], [168, 590], [352, 590], [380, 650]], ramen: [[196, 608, 18, 28], [251, 608, 18, 28], [306, 608, 18, 28]] },
        { soort: 'krat', x: 380, y: 714, b: 56, h: 56 },
        { soort: 'gevel', x: 540, y: 704, b: 150, h: 66, ramen: [[556, 720, 20, 36], [605, 720, 20, 36], [654, 720, 20, 36]] },
        { soort: 'zink', punten: [[540, 704], [560, 650], [670, 650], [690, 704]], ramen: [[580, 664, 18, 26], [632, 664, 18, 26]] },
        { soort: 'ijzer', punten: [[760, 770], [796, 670], [830, 586], [890, 586], [868, 670], [856, 770]] },
        { soort: 'ijzer', punten: [[850, 600], [880, 520], [903, 460], [948, 460], [930, 520], [918, 600]] }
      ],
      midden: [
        { soort: 'natuursteen', punten: [[745, 770], [1255, 770], [1255, 965], [745, 965]] },
        { soort: 'ijzer', punten: [[940, 460], [970, 330], [986, 180], [996, 170], [996, 110], [1004, 110], [1004, 170], [1014, 180], [1030, 330], [1060, 460]] },
        { soort: 'steiger', x: 830, y: 586, b: 340, h: 14 },
        { soort: 'steiger', x: 903, y: 460, b: 194, h: 12 }
      ],
      achter: [],
      starts: [[260, 590], [480, 770], [615, 650]]
    }),
    arena('egypte', 'Egypte', 'Piramides met een verborgen kamer', {
      helft: [
        { soort: 'zand', punten: [[30, 780], [860, 780], [836, 965], [56, 965]] },
        { soort: 'zandsteen', punten: [[130, 780], [390, 510], [410, 510], [670, 780], [470, 780], [470, 730], [330, 730], [330, 780]] },
        { soort: 'zandsteen', punten: [[610, 780], [720, 660], [740, 660], [850, 780]] }
      ],
      midden: [
        { soort: 'zand', punten: [[900, 780], [1100, 780], [1078, 965], [922, 965]] },
        { soort: 'zandsteen', punten: [[950, 780], [950, 756], [1050, 756], [1050, 780]] },
        { soort: 'zandsteen', punten: [[978, 756], [986, 580], [1000, 556], [1014, 580], [1022, 756]] }
      ],
      achter: [{ soort: 'muur', x: 330, y: 730, b: 140, h: 50 }],
      starts: [[400, 510], [80, 780], [730, 660]]
    })
  ];
})(globalThis.BB = globalThis.BB || {});
