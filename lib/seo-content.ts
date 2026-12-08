/**
 * Words written for search: the category landing pages (/furniture/[slug]) and the FAQs that
 * appear on pages and in their structured data. Plain data, shared by server and client code.
 *
 * Keep every statement true to how TANFEEZ works today (lead times, materials, delivery,
 * warranty, payment): search engines and AI assistants quote these pages word for word.
 */

export type Pair = { en: string; ar: string };
export type QA = { q: Pair; a: Pair };

export type CategoryPage = {
  /** Address: /furniture/<slug> */
  slug: string;
  /** The shop category it lists. */
  category: string;
  name: Pair;
  h1: Pair;
  title: Pair;
  description: Pair;
  intro: Pair;
  faq: QA[];
  /** Case studies to link, picked for what the factory made there (slugs from Projects). */
  projects: string[];
};

export const CATEGORY_PAGES: CategoryPage[] = [
  {
    slug: "sofas",
    projects: ["vox-cinema-theatre", "lafayette-gourmet", "lalique-tamer-beauty", "harvey-nichols-fashion-kids"],
    category: "sofas",
    name: { en: "Sofas & lounge", ar: "الكنب والجلسات" },
    h1: { en: "Custom sofas made in Dubai: L-shaped, corner and modular", ar: "كنب تفصيل في دبي: كنب زاوية وحرف L ومودولار" },
    title: { en: "Sofas in Dubai: L-Shaped, Corner & Custom Sofas", ar: "كنب تفصيل في دبي: كنب زاوية وحرف L من مصنعنا" },
    description: {
      en: "L-shaped, modular, channel and Chesterfield sofas made in our Dubai factory in the size, fabric and colour you choose. Delivered and installed across the UAE.",
      ar: "كنب على شكل L وكنب مودولار وتشيسترفيلد يُصنع في مصنعنا في دبي بالمقاس والقماش واللون الذي تختاره، مع التوصيل والتركيب في جميع الإمارات.",
    },
    intro: {
      en: "Every TANFEEZ sofa is built to order in our factory in Dubai Investment Park: L-shaped and corner sofas, modular sets, channel-tufted and Chesterfield designs, and long sofas for a majlis. Choose the size, then the fabric (bouclé, linen blend, performance velvet or full-grain leather) and the colour. Most sofas are ready in 7 to 21 days with no shipping from abroad, and our own team delivers and installs them anywhere in the UAE. Frames carry a 5-year warranty, and you can pay in 4 with Tabby or in 3 with Tamara. The same factory made the bespoke lounge sofas for THEATRE by VOX at Mall of the Emirates.",
      ar: "كل كنبة من تنفيذ تُصنع حسب الطلب في مصنعنا بمجمع دبي للاستثمار: كنب زاوية وعلى شكل L، وأطقم مودولار، وتصاميم مضلّعة وتشيسترفيلد، وكنب طويل للمجالس. اختر المقاس ثم القماش (بوكليه أو مزيج الكتان أو مخمل عملي أو جلد طبيعي كامل الحبيبات) واللون. معظم الكنب جاهز خلال 7 إلى 21 يوماً دون انتظار الشحن من الخارج، ويوصله فريقنا ويركّبه في أي مكان في الإمارات. الهياكل مضمونة 5 سنوات، ويمكنك الدفع على 4 دفعات مع تابي أو 3 مع تمارا. ومن المصنع نفسه خرجت الكنب المصممة خصيصاً لصالة THEATRE by VOX في مول الإمارات.",
    },
    faq: [
      {
        q: { en: "How long does a custom sofa take in Dubai?", ar: "كم يستغرق صنع كنبة حسب الطلب في دبي؟" },
        a: {
          en: "Most of our sofas are ready in 7 to 21 days. They are made in our own Dubai factory, so there is no international shipping to wait for.",
          ar: "معظم الكنب لدينا جاهز خلال 7 إلى 21 يوماً. يُصنع في مصنعنا في دبي، فلا داعي لانتظار شحن دولي.",
        },
      },
      {
        q: { en: "Can you make a sofa in my size and fabric?", ar: "هل يمكنكم صنع كنبة بمقاسي وقماشي؟" },
        a: {
          en: "Yes. We make sofas to your length, depth and layout, including large L-shapes and majlis seating, in bouclé, linen blend, performance velvet or leather. Free fabric samples are available.",
          ar: "نعم. نصنع الكنب بالطول والعمق والتوزيع الذي تريده، بما في ذلك كنب L الكبير وجلسات المجالس، بقماش البوكليه أو مزيج الكتان أو المخمل العملي أو الجلد. العينات المجانية متاحة.",
        },
      },
      {
        q: { en: "Can you make a sofa I saw online?", ar: "هل يمكنكم صنع كنبة رأيتها على الإنترنت؟" },
        a: {
          en: "Send us the photo on our Upload a photo page. We reply with what we can make, the size and the price, usually within the hour.",
          ar: "أرسل لنا الصورة عبر صفحة «ارفع صورة». نرد عليك بما يمكننا صنعه والمقاس والسعر، عادةً خلال ساعة.",
        },
      },
    ],
  },
  {
    slug: "armchairs",
    projects: ["vox-cinema-theatre", "corneliani", "lalique-tamer-beauty", "abu-al-abyad-accommodation"],
    category: "armchairs",
    name: { en: "Armchairs", ar: "الكراسي المنفردة" },
    h1: { en: "Armchairs made in Dubai", ar: "كراسٍ منفردة تُصنع في دبي" },
    title: { en: "Armchairs & Accent Chairs in Dubai, Made to Order", ar: "كراسي منفردة في دبي حسب الطلب" },
    description: {
      en: "Wingback, lounge and leather armchairs made to order in our Dubai factory, in the fabric and colour you choose. Delivered and installed across the UAE.",
      ar: "كراسي بظهر مجنّح وكراسي استرخاء وكراسي جلد تُصنع حسب الطلب في مصنعنا في دبي بالقماش واللون الذي تختاره، مع التوصيل في جميع الإمارات.",
    },
    intro: {
      en: "From wingback Chesterfields to curved lounge chairs and full-grain leather armchairs, our accent chairs are made to order in Dubai Investment Park. Choose the fabric and colour to match your sofa, or send us a photo of a chair you love and we will tell you how we can make it. Armchairs are ready in about 10 to 21 days and are delivered by our own team anywhere in the UAE.",
      ar: "من كراسي تشيسترفيلد بالظهر المجنّح إلى كراسي الاسترخاء المنحنية وكراسي الجلد الطبيعي، تُصنع كراسينا حسب الطلب في مجمع دبي للاستثمار. اختر القماش واللون ليتناسب مع كنبتك، أو أرسل لنا صورة كرسي أعجبك وسنخبرك كيف نصنعه. الكراسي جاهزة خلال 10 إلى 21 يوماً تقريباً، ويوصلها فريقنا إلى أي مكان في الإمارات.",
    },
    faq: [
      {
        q: { en: "Can I match an armchair to my sofa?", ar: "هل يمكنني اختيار كرسي يناسب كنبتي؟" },
        a: {
          en: "Yes. Choose the same fabric and colour as your sofa, or ask for free fabric samples first.",
          ar: "نعم. اختر القماش واللون نفسيهما لكنبتك، أو اطلب عينات أقمشة مجانية أولاً.",
        },
      },
      {
        q: { en: "Do you deliver armchairs outside Dubai?", ar: "هل توصلون الكراسي خارج دبي؟" },
        a: {
          en: "Yes. Our own team delivers and installs in all seven emirates, free on orders over AED 5,000.",
          ar: "نعم. فريقنا يوصل ويركّب في الإمارات السبع، ومجاناً للطلبات فوق 5,000 درهم.",
        },
      },
    ],
  },
  {
    slug: "beds",
    projects: ["abu-al-abyad-accommodation", "treasure-island", "harvey-nichols-fashion-kids", "vox-cinema-theatre"],
    category: "beds",
    name: { en: "Beds & bedroom", ar: "الأسرّة وغرف النوم" },
    h1: { en: "Custom beds made in Dubai", ar: "غرف نوم وأسرّة تفصيل في دبي" },
    title: { en: "Beds in Dubai: Upholstered & Wooden Beds, Made to Order", ar: "غرف نوم وأسرّة تفصيل في دبي: منجّدة وخشبية" },
    description: {
      en: "Upholstered, walnut, oak and storage beds made in our Dubai factory in your size and fabric. Free delivery and installation across the UAE over AED 5,000.",
      ar: "أسرّة منجّدة ومن خشب الجوز والبلوط وأسرّة بتخزين تُصنع في مصنعنا في دبي بمقاسك وقماشك. توصيل وتركيب مجاني في الإمارات فوق 5,000 درهم.",
    },
    intro: {
      en: "Our beds are made to order in Dubai: upholstered beds with tall headboards, walnut and oak platform beds, storage beds and kids' beds. We make them in standard sizes and in custom sizes for any room, with the headboard, fabric and finish you choose. Most beds are ready in 7 to 21 days, and our own team delivers, assembles and installs them across the UAE. Pay in 4 with Tabby or in 3 with Tamara.",
      ar: "تُصنع أسرّتنا حسب الطلب في دبي: أسرّة منجّدة بظهر عالٍ، وأسرّة منخفضة من خشب الجوز والبلوط، وأسرّة بتخزين، وأسرّة للأطفال. نصنعها بالمقاسات القياسية وبمقاسات خاصة لأي غرفة، مع الظهر والقماش واللون الذي تختاره. معظم الأسرّة جاهزة خلال 7 إلى 21 يوماً، ويوصلها فريقنا ويركّبها في جميع الإمارات. ادفع على 4 دفعات مع تابي أو 3 مع تمارا.",
    },
    faq: [
      {
        q: { en: "Can you make a king-size or custom-size bed?", ar: "هل تصنعون سريراً بمقاس كينغ أو بمقاس خاص؟" },
        a: {
          en: "Yes. We make beds in standard sizes and to your exact measurements, including wide headboards that run wall to wall.",
          ar: "نعم. نصنع الأسرّة بالمقاسات القياسية وبمقاساتك الدقيقة، بما في ذلك الظهر العريض الممتد من جدار إلى جدار.",
        },
      },
      {
        q: { en: "Do you make beds with storage?", ar: "هل تصنعون أسرّة بتخزين؟" },
        a: {
          en: "Yes, storage beds are part of our range. Ask us about adding storage to other designs.",
          ar: "نعم، الأسرّة بتخزين ضمن مجموعتنا. اسألنا عن إضافة التخزين إلى تصاميم أخرى.",
        },
      },
    ],
  },
  {
    slug: "tv-walls",
    projects: ["corneliani", "pal-zileri", "drykorn", "vilhelm-parfumerie"],
    category: "media",
    name: { en: "TV & media walls", ar: "جدران التلفزيون" },
    h1: { en: "TV walls made in Dubai", ar: "جدران تلفزيون تُصنع في دبي" },
    title: { en: "TV Walls & Media Units in Dubai, Custom Made", ar: "جدران وديكورات تلفزيون في دبي تفصيل حسب الطلب" },
    description: {
      en: "Custom TV walls, media units and fireplace walls in walnut, oak, lacquer and concrete-look finishes, measured, made and installed by our Dubai team.",
      ar: "جدران تلفزيون ووحدات ميديا وجدران مدفأة بتشطيبات الجوز والبلوط واللاكيه ومظهر الخرسانة، يقيسها ويصنعها ويركّبها فريقنا في دبي.",
    },
    intro: {
      en: "A made-to-measure TV wall is built for one room, so we measure yours first. Our Dubai factory makes media units, panelled walls in walnut and oak, lacquered and concrete-look finishes, and fireplace walls, with cable routing, lighting and storage planned into the design. Our own team installs everything. Each design shows its own lead time; a wall built to your measurements usually takes 3 to 5 weeks after we measure.",
      ar: "جدار التلفزيون المصنوع بالمقاس يُصنع لغرفة واحدة، لذلك نقيس غرفتك أولاً. يصنع مصنعنا في دبي وحدات الميديا والجدران المكسوّة بالجوز والبلوط والتشطيبات اللامعة وبمظهر الخرسانة وجدران المدافئ، مع تمديد الكابلات والإضاءة والتخزين ضمن التصميم. فريقنا يركّب كل شيء. يظهر لكل تصميم موعد تجهيزه، أما الجدار المصنوع بمقاساتك فيستغرق عادةً 3 إلى 5 أسابيع بعد أخذ القياسات.",
    },
    faq: [
      {
        q: { en: "Do you measure before making a TV wall?", ar: "هل تأخذون القياسات قبل صنع جدار التلفزيون؟" },
        a: {
          en: "Yes, for walls built to your measurements: we visit, measure and confirm the design with you before production, then our team installs it. Ready designs show their own lead time on the product page.",
          ar: "نعم، للجدران المصنوعة بمقاساتك: نزورك ونقيس الجدار ونؤكد التصميم معك قبل التصنيع، ثم يركّبه فريقنا. التصاميم الجاهزة تعرض مدة تجهيزها في صفحتها.",
        },
      },
      {
        q: { en: "Can the TV wall hide cables and include lighting?", ar: "هل يمكن أن يخفي جدار التلفزيون الكابلات ويتضمن إضاءة؟" },
        a: {
          en: "Yes. Cable routing, LED lighting and storage can be planned into the design around your screen size.",
          ar: "نعم. يمكن تخطيط تمديد الكابلات وإضاءة LED والتخزين ضمن التصميم حسب مقاس شاشتك.",
        },
      },
    ],
  },
  {
    slug: "wardrobes",
    projects: ["corneliani", "pal-zileri", "pellini", "harvey-nichols-fashion-kids"],
    category: "storage",
    name: { en: "Wardrobes & storage", ar: "الخزائن والتخزين" },
    h1: { en: "Fitted wardrobes made to measure in Dubai", ar: "خزائن ملابس وكبتات تفصيل في دبي" },
    title: { en: "Fitted Wardrobes & Walk-in Closets in Dubai", ar: "خزائن ملابس وكبتات تفصيل في دبي وغرف ملابس" },
    description: {
      en: "Fitted wardrobes, sliding-door wardrobes and walk-in closets made to measure in our Dubai factory and installed by our own team across the UAE.",
      ar: "خزائن مدمجة وخزائن بأبواب منزلقة وغرف ملابس تُصنع بالمقاس في مصنعنا في دبي ويركّبها فريقنا في جميع الإمارات.",
    },
    intro: {
      en: "Fitted wardrobes, sliding-door wardrobes, walk-in closets and under-stair storage, made to measure in our Dubai factory. We measure your space, plan the shelves, hanging rails and drawers with you, and install everything ourselves. Each design shows its own lead time; a wardrobe built to your measurements usually takes 3 to 5 weeks after we measure.",
      ar: "خزائن مدمجة وخزائن بأبواب منزلقة وغرف ملابس وتخزين تحت الدرج، تُصنع بالمقاس في مصنعنا في دبي. نقيس المساحة ونخطط الرفوف وقضبان التعليق والأدراج معك، ونركّب كل شيء بأنفسنا. يظهر لكل تصميم موعد تجهيزه، أما الخزانة المصنوعة بمقاساتك فتستغرق عادةً 3 إلى 5 أسابيع بعد أخذ القياسات.",
    },
    faq: [
      {
        q: { en: "How long does a fitted wardrobe take?", ar: "كم تستغرق الخزانة المدمجة؟" },
        a: {
          en: "A wardrobe built to your measurements usually takes 3 to 5 weeks after we measure, including installation by our own team. Ready designs show their lead time on the product page.",
          ar: "الخزانة المصنوعة بمقاساتك تستغرق عادةً 3 إلى 5 أسابيع بعد أخذ القياسات، بما في ذلك التركيب من فريقنا. وتظهر مدة تجهيز التصاميم الجاهزة في صفحة كل منتج.",
        },
      },
      {
        q: { en: "Do you make walk-in closets?", ar: "هل تصنعون غرف ملابس؟" },
        a: {
          en: "Yes, from open walk-in closets to dressing rooms with vanities, planned around your room.",
          ar: "نعم، من غرف الملابس المفتوحة إلى غرف التبديل مع التسريحات، مصممة حسب غرفتك.",
        },
      },
    ],
  },
  {
    slug: "tables",
    projects: ["corneliani", "peserico", "izu-brasserie", "home-of-scent"],
    category: "tables",
    name: { en: "Tables & vanities", ar: "الطاولات والتسريحات" },
    h1: { en: "Tables made in Dubai", ar: "طاولات تُصنع في دبي" },
    title: { en: "Dining Tables, Coffee Tables & Vanities in Dubai", ar: "طاولات طعام وقهوة وتسريحات تفصيل في دبي" },
    description: {
      en: "Live-edge walnut dining tables, coffee tables, desks and vanities made to order in our Dubai factory. Delivered and installed across the UAE.",
      ar: "طاولات طعام من خشب الجوز بحافة طبيعية وطاولات قهوة ومكاتب وتسريحات تُصنع حسب الطلب في مصنعنا في دبي، مع التوصيل والتركيب في الإمارات.",
    },
    intro: {
      en: "Solid wood dining tables, including live-edge walnut, plus coffee tables, desks and vanities, made to order in Dubai Investment Park. Choose the size for your room and the finish for your home. Most tables are ready in 7 to 21 days and are delivered and installed by our own team.",
      ar: "طاولات طعام من الخشب الطبيعي، منها خشب الجوز بحافة طبيعية، إلى جانب طاولات القهوة والمكاتب والتسريحات، تُصنع حسب الطلب في مجمع دبي للاستثمار. اختر المقاس المناسب لغرفتك واللون المناسب لمنزلك. معظم الطاولات جاهزة خلال 7 إلى 21 يوماً، ويوصلها فريقنا ويركّبها.",
    },
    faq: [
      {
        q: { en: "Can I order a dining table in a custom size?", ar: "هل يمكنني طلب طاولة طعام بمقاس خاص؟" },
        a: {
          en: "Yes. Tell us the length and width you need and we will confirm the price and the date.",
          ar: "نعم. أخبرنا بالطول والعرض اللذين تحتاجهما وسنؤكد لك السعر والموعد.",
        },
      },
    ],
  },
  {
    slug: "joinery",
    projects: ["hovi-digital-lab", "the-scent-library", "pentagon-coffee", "moishi-kiosk"],
    category: "joinery",
    name: { en: "Stairs, doors & joinery", ar: "السلالم والأبواب والنجارة" },
    h1: { en: "Joinery made in Dubai", ar: "نجارة تُصنع في دبي" },
    title: { en: "Custom Joinery in Dubai: Staircases, Doors & Partitions", ar: "نجارة حسب الطلب في دبي: سلالم وأبواب وفواصل" },
    description: {
      en: "Floating oak staircases, steel balustrades, barn and sliding doors and slatted partitions, measured, made and installed by our Dubai joinery team.",
      ar: "سلالم بلوط معلّقة ودرابزين من الحديد وأبواب منزلقة وفواصل خشبية، يقيسها ويصنعها ويركّبها فريق النجارة لدينا في دبي.",
    },
    intro: {
      en: "Our joinery team builds the pieces that become part of the house: floating oak staircases, black steel balustrades, barn and sliding doors, slatted partitions and built-in storage. Everything is measured on site, made in our Dubai factory and installed by our own team, the same team behind fit-outs for brands at The Dubai Mall.",
      ar: "يصنع فريق النجارة لدينا القطع التي تصبح جزءاً من المنزل: سلالم بلوط معلّقة، ودرابزين من الحديد الأسود، وأبواب منزلقة، وفواصل خشبية، وخزائن مدمجة. كل شيء يُقاس في الموقع ويُصنع في مصنعنا في دبي ويركّبه فريقنا، الفريق نفسه الذي ينفّذ مشاريع لعلامات تجارية في دبي مول.",
    },
    faq: [
      {
        q: { en: "Do you install the joinery yourselves?", ar: "هل تركّبون أعمال النجارة بأنفسكم؟" },
        a: {
          en: "Yes. We measure, make and install everything with our own team.",
          ar: "نعم. نقيس ونصنع ونركّب كل شيء بفريقنا.",
        },
      },
    ],
  },
];

const BY_CATEGORY = new Map(CATEGORY_PAGES.map((c) => [c.category, c]));

export const categoryPage = (slug: string) => CATEGORY_PAGES.find((c) => c.slug === slug);

/** Where a shop category lives: its landing page when it has one, otherwise the filtered shop. */
export const categoryHref = (category: string) => {
  const page = BY_CATEGORY.get(category);
  return page ? `/furniture/${page.slug}` : `/shop?c=${category}`;
};
export const landingFor = (category: string) => BY_CATEGORY.get(category);

/* ───────────────────────── FAQs used on pages and in their structured data ───────────────────────── */

export const HOME_FAQ: QA[] = [
  {
    q: { en: "How long does delivery take?", ar: "كم يستغرق التوصيل؟" },
    a: {
      en: "Each piece shows its own lead time. Most sofas, beds and tables are ready in 7–21 days; wardrobes and TV walls built to your measurements take 3–5 weeks after we measure.",
      ar: "تظهر مدة تجهيز كل قطعة في صفحتها. معظم الكنب والأسرّة والطاولات جاهزة خلال 7–21 يوماً، والخزائن وجدران التلفزيون المصنوعة بمقاساتك خلال 3–5 أسابيع بعد أخذ القياسات.",
    },
  },
  {
    q: { en: "Which colours and fabrics can I order?", ar: "ما الألوان والأقمشة المتوفرة؟" },
    a: {
      en: "Each piece shows the fabrics and colours it comes in. For anything else, tap “Need a different size or fabric?” on the product and we’ll quote it.",
      ar: "تعرض كل قطعة الأقمشة والألوان المتوفرة لها. لغير ذلك، اضغط «تحتاج مقاساً أو قماشاً مختلفاً؟» في صفحة المنتج وسنرسل لك عرض سعر.",
    },
  },
  {
    q: { en: "Do you deliver across the UAE?", ar: "هل توصلون لجميع الإمارات؟" },
    a: {
      en: "Yes, our own team delivers and installs in all seven emirates, free on orders over AED 5,000.",
      ar: "نعم، فريقنا يوصل ويركّب في الإمارات السبع، ومجاناً للطلبات فوق 5,000 درهم.",
    },
  },
  {
    q: { en: "How can I pay?", ar: "ما طرق الدفع؟" },
    a: {
      en: "Cash on delivery, bank transfer, or interest-free instalments with Tabby (4 payments) or Tamara (3 payments).",
      ar: "نقداً عند الاستلام، أو بالتحويل البنكي، أو بالتقسيط بدون فوائد مع تابي (4 دفعات) أو تمارا (3 دفعات).",
    },
  },
];

export const UPLOAD_FAQ: QA[] = [
  {
    q: { en: "Can you really make any piece?", ar: "هل يمكنكم صنع أي قطعة فعلاً؟" },
    a: {
      en: "Most sofas, armchairs, beds, TV walls, wardrobes, tables and joinery, yes. If something in your photo can’t be made exactly as shown, we tell you straight away and suggest the closest option.",
      ar: "معظم الكنب والكراسي والأسرّة وجدران التلفزيون والخزائن والطاولات وأعمال النجارة، نعم. وإن تعذّر صنع شيء في صورتك كما هو تماماً، نخبرك فوراً ونقترح أقرب خيار.",
    },
  },
  {
    q: { en: "How much will it cost?", ar: "كم ستكلف؟" },
    a: {
      en: "It depends on the size and the materials. We reply with a clear price for your piece, and you can pay in 4 with Tabby or in 3 with Tamara, interest-free.",
      ar: "يعتمد السعر على المقاس والخامات. نرسل لك سعراً واضحاً لقطعتك، ويمكنك الدفع على 4 دفعات مع تابي أو 3 دفعات مع تمارا، بدون فوائد.",
    },
  },
  {
    q: { en: "How long does it take?", ar: "كم تستغرق؟" },
    a: {
      en: "Most sofas, beds and tables are ready in 7–21 days; wardrobes and TV walls built to your measurements take 3–5 weeks after we measure. Everything is made here, so there is no shipping from abroad.",
      ar: "معظم الكنب والأسرّة والطاولات جاهزة خلال 7–21 يوماً، والخزائن وجدران التلفزيون المصنوعة بمقاساتك خلال 3–5 أسابيع بعد أخذ القياسات. كل شيء يُصنع هنا، فلا شحن من الخارج.",
    },
  },
  {
    q: { en: "Do I have to order?", ar: "هل يجب أن أطلب؟" },
    a: {
      en: "No. The reply and the price are free, with no obligation. We only use your photo to answer you.",
      ar: "لا. الرد والسعر مجانيان ودون أي التزام. نستخدم صورتك فقط للرد عليك.",
    },
  },
];
