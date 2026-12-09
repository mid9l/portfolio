// Cases shown as rows in "Selected work" and as case pages (case.html?p=<slug>).
// cats drive the filters: branding | social | ads | posters | merch | photobook.
// items are the rows of the case page, top to bottom:
//   "name"            one image, full width (file assets/work/name.webp)
//   ["a", "b", ...]   images side by side at equal height
//   { video: url }    an embedded video
//   { series: title, client, kind, desc, items: [...] }
//                     an ad series: a card on the case page that opens its own rows in a sheet
// Generated from the "Site · Cases" page in Figma by tools/sync_from_figma.py — edit in Figma, then sync.
window.CASES = [
  {
    "title": "Photobook Anxiety",
    "cats": [
      "photobook"
    ],
    "year": "2026",
    "label": "Print",
    "desc": "The spreads are being shot right now. The full case lands here soon.",
    "soon": true,
    "ua": {
      "title": "Фотокнига Anxiety",
      "label": "Друк",
      "desc": "Розвороти саме зараз знімаються. Повний кейс з’явиться тут найближчим часом."
    },
    "items": []
  },
  {
    "title": "DAYDREAM: Fantasy book festival",
    "cats": [
      "branding",
      "posters",
      "ads",
      "social",
      "merch"
    ],
    "year": "2026",
    "label": "Brand identity",
    "desc": "DAYDREAM is a fantasy book festival where reading becomes an adventure. A book fair, author talks, cosplay and creative workshops transform a city park into a fairytale town. The logo is inspired by medieval signboards, like those above market stalls and festival entrances in fantasy worlds and our own.",
    "behance": "https://www.behance.net/gallery/259135135/FANTASY-BOOK-FESTIVAL-BRAND-IDENTITY-DESIGN",
    "ua": {
      "title": "DAYDREAM: фестиваль фентезі-книг",
      "label": "Айдентика",
      "desc": "DAYDREAM — фестиваль фентезі-книг, де читання стає пригодою. Книжковий ярмарок, зустрічі з авторами, косплей і творчі майстерні перетворюють міський парк на казкове містечко. Логотип натхненний середньовічними вивісками — такими, що висять над ринковими ятками й входами на фестивалі у фентезі-світах і в нашому."
    },
    "items": [
      "daydream-fantasy-book-festival-136-6409",
      "daydream-fantasy-book-festival-136-6425",
      "daydream-fantasy-book-festival-136-6590",
      "daydream-fantasy-book-festival-136-6960",
      "daydream-fantasy-book-festival-136-6455",
      "daydream-fantasy-book-festival-136-6449",
      "daydream-fantasy-book-festival-136-6451",
      "daydream-fantasy-book-festival-136-6460",
      "daydream-fantasy-book-festival-136-6457",
      "daydream-fantasy-book-festival-136-6453",
      "daydream-fantasy-book-festival-136-6441",
      "daydream-fantasy-book-festival-136-6443",
      "daydream-fantasy-book-festival-136-6445",
      "daydream-fantasy-book-festival-136-6439",
      "daydream-fantasy-book-festival-136-6447"
    ]
  },
  {
    "title": "PTSD: Poster series",
    "cats": [
      "posters"
    ],
    "year": "2026",
    "label": "Posters",
    "desc": "Social posters about post-traumatic stress, drawn in ASCII characters, with real helpline numbers.",
    "ua": {
      "title": "ПТСР: серія постерів",
      "label": "Постери",
      "desc": "Соціальні постери про посттравматичний стресовий розлад, намальовані ASCII-символами, зі справжніми номерами гарячих ліній."
    },
    "items": [
      [
        "ptsr-1",
        "ptsr-2",
        "ptsr-3"
      ]
    ]
  },
  {
    "title": "Social media",
    "cats": [
      "social"
    ],
    "year": "2026",
    "label": "Ad creatives",
    "desc": "Instagram carousels about AI image prompts: hooks, steps and the result.",
    "ua": {
      "title": "Соцмережі",
      "label": "Рекламні креативи",
      "desc": "Каруселі для Instagram про промпти для AI-зображень: хук, кроки й результат."
    },
    "items": [
      {
        "series": "AI prompts carousel",
        "client": "Dualio",
        "kind": "Instagram carousel",
        "desc": "Instagram carousel about AI image prompts: the hook, the steps and the result.",
        "ua": {
          "series": "Карусель про AI-промпти",
          "desc": "Карусель для Instagram про промпти для AI-зображень: хук, кроки й результат.",
          "kind": "Карусель для Instagram"
        },
        "items": [
          [
            "social-ai-1",
            "social-ai-2"
          ],
          [
            "social-ai-3",
            "social-ai-4"
          ]
        ]
      }
    ]
  },
  {
    "title": "Google/meta ads",
    "cats": [
      "ads"
    ],
    "year": "2026",
    "label": "Ad creatives",
    "desc": "Meta and Google creatives for e-commerce: average CTR 3.5% across 33 creatives; the best one reached 6.1%.",
    "ua": {
      "title": "Реклама Google/Meta",
      "label": "Рекламні креативи",
      "desc": "Креативи для Meta і Google для e-commerce: середній CTR 3,5% на 33 креативах; найкращий сягнув 6,1%."
    },
    "items": [
      {
        "series": "MebliStock",
        "client": "MebliStock",
        "kind": "Meta ads · Google display",
        "desc": "Pack: a feed post, a story and a site banner.",
        "ua": {
          "series": "MebliStock",
          "desc": "Пакет: пост у стрічку, сторіс і банер для сайту.",
          "kind": "Реклама Meta · Google Display"
        },
        "look": {
          "google-meta-ads-187-1319": [
            0.604,
            1
          ],
          "google-meta-ads-187-1289": [
            0.483,
            1
          ],
          "google-meta-ads-187-1386": [
            0.544,
            1
          ],
          "google-meta-ads-187-1359": [
            0.604,
            1
          ],
          "mebli-banner": [
            1,
            1
          ],
          "mebli-post": [
            0.61,
            1
          ],
          "mebli-story": [
            0.61,
            1
          ],
          "google-meta-ads-187-1431": [
            0.63,
            1
          ],
          "google-meta-ads-187-1402": [
            0.788,
            1
          ],
          "google-meta-ads-187-1459": [
            0.788,
            1
          ]
        },
        "items": [
          "google-meta-ads-187-1319",
          "google-meta-ads-187-1289",
          "google-meta-ads-187-1386",
          "google-meta-ads-187-1359",
          "mebli-banner",
          "mebli-post",
          "mebli-story",
          "google-meta-ads-187-1431",
          "google-meta-ads-187-1402",
          "google-meta-ads-187-1459"
        ]
      },
      {
        "series": "Uvisni",
        "client": "Uvisni",
        "kind": "Meta ads · Google display",
        "desc": "Pack: a feed post, a story and a site banner.",
        "ua": {
          "series": "Uvisni",
          "desc": "Пакет: пост у стрічку, сторіс і банер для сайту.",
          "kind": "Реклама Meta · Google Display"
        },
        "look": {
          "google-meta-ads-1": [
            0.697,
            0
          ],
          "google-meta-ads-184-707": [
            0.576,
            0
          ],
          "google-meta-ads-184-641": [
            0.64,
            0
          ],
          "google-meta-ads-187-1711": [
            0.536,
            0
          ],
          "google-meta-ads-187-1488": [
            0.595,
            0
          ],
          "google-meta-ads-187-1656": [
            0.595,
            0
          ],
          "google-meta-ads-187-1600": [
            0.476,
            0
          ]
        },
        "items": [
          "uvisni-banner",
          "google-meta-ads-1",
          "google-meta-ads-184-707",
          "google-meta-ads-184-641",
          "google-meta-ads-187-1711",
          "google-meta-ads-187-1488",
          "google-meta-ads-187-1656",
          "google-meta-ads-187-1600"
        ]
      }
    ]
  },
  {
    "title": "Film posters",
    "cats": [
      "posters"
    ],
    "year": "2026",
    "label": "Posters",
    "desc": "Key art for romance shorts: Under One Umbrella, Wrong Number, Her Favorite Song, My New Neighbor, Once in Tokyo.",
    "ua": {
      "title": "Кіноафіші",
      "label": "Постери",
      "desc": "Кі-арти для романтичних короткометражок: Under One Umbrella, Wrong Number, Her Favorite Song, My New Neighbor, Once in Tokyo."
    },
    "items": [
      [
        "film-1",
        "film-4",
        "film-posters-1"
      ],
      [
        "film-posters-2",
        "film-2",
        "film-5"
      ]
    ]
  },
  {
    "title": "Smalltalk: Logo & brand identity",
    "cats": [
      "branding",
      "social",
      "ads",
      "merch"
    ],
    "year": "2026",
    "label": "Brand identity",
    "desc": "Learning a language shouldn’t feel like a chore. SmallTalk is a language-learning app that makes learning feel simple, engaging and closer to real-life conversation. The identity is built around an expressive cloud character that celebrates progress with animations and emotions, on a bright but calm palette and a flexible system for the app and every digital touchpoint.",
    "behance": "https://www.behance.net/gallery/253730695/Smalltalk-Logo-Brand-Identity",
    "ua": {
      "title": "Smalltalk: логотип та айдентика",
      "label": "Айдентика",
      "desc": "Вивчення мови не має бути обов’язком. SmallTalk — застосунок для вивчення мов, з яким навчання стає простим, захопливим і ближчим до живої розмови. Айдентика побудована навколо виразного персонажа-хмаринки, що радіє прогресу анімаціями й емоціями, на яскравій, але спокійній палітрі та гнучкій системі для застосунку й усіх цифрових точок контакту."
    },
    "items": [
      "bh-smalltalk-01",
      "bh-smalltalk-02",
      [
        "bh-smalltalk-03",
        "bh-smalltalk-04"
      ],
      {
        "video": "https://kinescope.io/embed/o8rXeBYffoB6ZBbmRA57zE"
      },
      [
        "bh-smalltalk-05",
        "bh-smalltalk-06",
        "bh-smalltalk-07"
      ],
      [
        "bh-smalltalk-08",
        "bh-smalltalk-09",
        "bh-smalltalk-10"
      ],
      [
        "bh-smalltalk-11",
        "bh-smalltalk-12"
      ],
      "bh-smalltalk-13",
      [
        "bh-smalltalk-14",
        "bh-smalltalk-15"
      ],
      "bh-smalltalk-16",
      "bh-smalltalk-17",
      [
        "bh-smalltalk-18",
        "bh-smalltalk-19"
      ]
    ]
  },
  {
    "title": "YogaPet: Logo & brand identity",
    "cats": [
      "branding",
      "merch"
    ],
    "year": "2025",
    "label": "Brand identity & packaging",
    "desc": "YogaPet is a premium freeze-dried cat food concept focused on balanced nutrition and pet well-being. It helps cats safely lose or gain weight and works as a complete diet or a food topper, with a premium identity that reflects care, quality and a healthy lifestyle.",
    "behance": "https://www.behance.net/gallery/251869225/YogaPet-Logo-Brand-Identity",
    "ua": {
      "title": "YogaPet: логотип та айдентика",
      "label": "Айдентика та пакування",
      "desc": "YogaPet — концепт преміального сублімованого корму для котів, зосередженого на збалансованому харчуванні й добробуті тварини. Він допомагає котам безпечно схуднути або набрати вагу й підходить як повноцінний раціон або топер до корму, а преміальна айдентика передає турботу, якість і здоровий спосіб життя."
    },
    "items": [
      "yogapet-logo-and-brand-identity-1",
      "yogapet-logo-and-brand-identity-136-6615",
      "yogapet-logo-and-brand-identity-2",
      "yogapet-logo-and-brand-identity-136-6597",
      "yogapet-logo-and-brand-identity-3",
      "yogapet-logo-and-brand-identity-4",
      "yogapet-logo-and-brand-identity-5",
      "yogapet-logo-and-brand-identity-6"
    ]
  },
  {
    "title": "Vyshyvka: Ukrainian folk typeface & book",
    "cats": [
      "posters",
      "branding",
      "photobook"
    ],
    "year": "2025",
    "label": "Type & book design",
    "desc": "An original display typeface based on Nadnipryanshchyna embroidery, combining the geometric modularity of folk ornament with a classic structure (prototype — Bodoni). A full uppercase Ukrainian alphabet, numerals and punctuation, applied to a book edition of Kotliarevskyi’s “Eneida”: title composition, cover, endpapers and pages.",
    "behance": "https://www.behance.net/gallery/242122879/Ukrainian-Folk-Typeface-Book-Design",
    "ua": {
      "title": "Вишивка: український народний шрифт і книга",
      "label": "Шрифт і дизайн книги",
      "desc": "Авторський акцидентний шрифт на основі надніпрянської вишивки, що поєднує геометричну модульність народного орнаменту з класичною структурою (прототип — Bodoni). Повна велика українська абетка, цифри й розділові знаки, застосовані у виданні «Енеїди» Котляревського: титульна композиція, обкладинка, форзаци й сторінки."
    },
    "items": [
      "bh-vyshyvka-01",
      "bh-vyshyvka-02",
      "bh-vyshyvka-03",
      "bh-vyshyvka-04"
    ]
  }
];

window.CASES.forEach(c => {
  // URL slug for the case page, and a flat image list for previews and the viewer.
  c.slug = c.title.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const flat = items => items.flatMap(it => typeof it === 'string' ? [it] : Array.isArray(it) ? it : it && it.series ? flat(it.items) : []);
  c.imgs = flat(c.items);
});

// Pixel sizes of every image, so rows reserve space before loading.
window.IMG_SIZES = {"bh-smalltalk-01":[1000,563],"bh-smalltalk-02":[1400,279],"bh-smalltalk-03":[1200,800],"bh-smalltalk-04":[1200,800],"bh-smalltalk-05":[1080,1350],"bh-smalltalk-06":[1080,1350],"bh-smalltalk-07":[1080,1350],"bh-smalltalk-08":[1080,1350],"bh-smalltalk-09":[1080,1350],"bh-smalltalk-10":[1080,1350],"bh-smalltalk-11":[1200,1374],"bh-smalltalk-12":[1200,1373],"bh-smalltalk-13":[1400,788],"bh-smalltalk-14":[1067,1003],"bh-smalltalk-15":[1200,770],"bh-smalltalk-16":[1400,788],"bh-smalltalk-17":[1000,209],"bh-smalltalk-18":[1067,925],"bh-smalltalk-19":[1200,710],"bh-vyshyvka-01":[1400,704],"bh-vyshyvka-02":[1400,2103],"bh-vyshyvka-03":[1400,1401],"bh-vyshyvka-04":[1400,2092],"daydream-fantasy-book-festival-136-6409":[2000,1189],"daydream-fantasy-book-festival-136-6425":[2000,1000],"daydream-fantasy-book-festival-136-6439":[2000,1429],"daydream-fantasy-book-festival-136-6441":[2000,1452],"daydream-fantasy-book-festival-136-6443":[2000,1429],"daydream-fantasy-book-festival-136-6445":[2000,1315],"daydream-fantasy-book-festival-136-6447":[2000,306],"daydream-fantasy-book-festival-136-6449":[2000,1333],"daydream-fantasy-book-festival-136-6451":[2000,1250],"daydream-fantasy-book-festival-136-6453":[2000,1333],"daydream-fantasy-book-festival-136-6455":[2000,1189],"daydream-fantasy-book-festival-136-6457":[2000,1189],"daydream-fantasy-book-festival-136-6460":[2000,1209],"daydream-fantasy-book-festival-136-6590":[2000,1335],"daydream-fantasy-book-festival-136-6960":[2000,944],"film-1":[563,1000],"film-2":[563,1000],"film-4":[563,1000],"film-5":[563,1000],"film-posters-1":[1000,1777],"film-posters-2":[1000,1777],"google-meta-ads-1":[1244,652],"google-meta-ads-184-641":[1142,1142],"google-meta-ads-184-707":[1028,1826],"google-meta-ads-187-1289":[863,1078],"google-meta-ads-187-1319":[1078,1078],"google-meta-ads-187-1359":[1078,565],"google-meta-ads-187-1386":[971,1725],"google-meta-ads-187-1402":[1406,1406],"google-meta-ads-187-1431":[1125,1406],"google-meta-ads-187-1459":[1406,736],"google-meta-ads-187-1488":[1063,1063],"google-meta-ads-187-1600":[850,1063],"google-meta-ads-187-1656":[1063,556],"google-meta-ads-187-1711":[956,1700],"hero-black-friday":[546,683],"mebli-banner":[1200,480],"mebli-post":[900,900],"mebli-red-post":[900,900],"mebli-story":[563,1000],"metro":[900,600],"poster-red":[636,900],"ptsr-1":[1000,1415],"ptsr-2":[1000,1415],"ptsr-3":[1000,1415],"social-ai-1":[720,900],"social-ai-2":[720,900],"social-ai-3":[720,900],"social-ai-4":[720,900],"tote":[900,665],"uvisni-banner":[1200,480],"yogapet-logo-and-brand-identity-1":[2000,1125],"yogapet-logo-and-brand-identity-136-6597":[2000,1068],"yogapet-logo-and-brand-identity-136-6615":[2000,754],"yogapet-logo-and-brand-identity-2":[2000,1125],"yogapet-logo-and-brand-identity-3":[2000,1126],"yogapet-logo-and-brand-identity-4":[2000,1126],"yogapet-logo-and-brand-identity-5":[2000,1892],"yogapet-logo-and-brand-identity-6":[2000,1126]};
