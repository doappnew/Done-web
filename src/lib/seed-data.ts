// Données initiales (prestations, projets, réglages). Semées une seule fois,
// ensuite modifiables depuis l'administration.

export type ServiceText = {
  title: string;
  summary: string;
  description: string;
  benefits: string[];
  features: string[];
};

export const SERVICES_SEED: { slug: string; fr: ServiceText; en: ServiceText }[] = [
  {
    slug: "web",
    fr: {
      title: "Création de sites web",
      summary: "Sites vitrines, institutionnels et sur mesure.",
      description:
        "Un site web clair, rapide et professionnel, pensé pour présenter votre activité, inspirer confiance et convaincre vos visiteurs, quel que soit leur écran.",
      benefits: [
        "Une image professionnelle dès le premier regard",
        "Un site rapide, lisible sur mobile comme sur ordinateur",
        "Une structure pensée pour être bien référencée",
      ],
      features: [
        "Sites vitrines professionnels",
        "Sites institutionnels",
        "Sites web d'entreprises",
        "Landing pages",
        "Sites personnalisés",
        "Sites web responsive",
      ],
    },
    en: {
      title: "Website creation",
      summary: "Showcase, corporate and custom websites.",
      description:
        "A clear, fast and professional website designed to present your business, build trust and convince your visitors, whatever their screen.",
      benefits: [
        "A professional image from the very first glance",
        "A fast site that reads well on mobile and desktop",
        "A structure built to be found on search engines",
      ],
      features: [
        "Professional showcase websites",
        "Institutional websites",
        "Business websites",
        "Landing pages",
        "Custom websites",
        "Responsive websites",
      ],
    },
  },
  {
    slug: "app",
    fr: {
      title: "Développement d'applications",
      summary: "Applications web, plateformes et marketplaces.",
      description:
        "Des applications web sur mesure, de la plateforme communautaire à la marketplace, conçues autour de vos utilisateurs et de votre modèle d'activité.",
      benefits: [
        "Une application construite autour de votre besoin réel",
        "Une architecture évolutive pour accompagner votre croissance",
        "Un interlocuteur unique, du cahier des charges à la mise en ligne",
      ],
      features: [
        "Applications web sur mesure",
        "Plateformes numériques",
        "Marketplaces",
        "Boutiques en ligne",
        "Plateformes de réservation",
        "Systèmes de gestion",
        "Applications communautaires",
      ],
    },
    en: {
      title: "Application development",
      summary: "Web applications, platforms and marketplaces.",
      description:
        "Custom web applications, from community platforms to marketplaces, designed around your users and your business model.",
      benefits: [
        "An application built around your real needs",
        "A scalable architecture that grows with you",
        "One point of contact, from requirements to launch",
      ],
      features: [
        "Custom web applications",
        "Digital platforms",
        "Marketplaces",
        "Online stores",
        "Booking platforms",
        "Management systems",
        "Community applications",
      ],
    },
  },
  {
    slug: "ai",
    fr: {
      title: "Intelligence artificielle",
      summary: "Assistants IA, automatisation et solutions intelligentes.",
      description:
        "Intégrez l'intelligence artificielle là où elle apporte une vraie valeur : assistants, automatisation de tâches, applications intelligentes et plateformes éducatives.",
      benefits: [
        "Des usages concrets de l'IA, au service de votre activité",
        "Moins de tâches répétitives grâce à l'automatisation",
        "Des expériences plus personnalisées pour vos utilisateurs",
      ],
      features: [
        "Intégration d'assistants IA",
        "Développement d'applications intelligentes",
        "Intégration de modèles d'intelligence artificielle",
        "Création de professeurs virtuels",
        "Automatisation de processus",
        "Plateformes éducatives intelligentes",
      ],
    },
    en: {
      title: "Artificial intelligence",
      summary: "AI assistants, automation and smart solutions.",
      description:
        "Bring artificial intelligence where it adds real value: assistants, task automation, smart applications and intelligent learning platforms.",
      benefits: [
        "Concrete uses of AI, in service of your business",
        "Fewer repetitive tasks thanks to automation",
        "More personalised experiences for your users",
      ],
      features: [
        "AI assistant integration",
        "Smart application development",
        "Integration of artificial intelligence models",
        "Virtual teachers",
        "Process automation",
        "Intelligent learning platforms",
      ],
    },
  },
  {
    slug: "web3",
    fr: {
      title: "Web3 et Pi Network",
      summary: "Applications blockchain et solutions Web3.",
      description:
        "Conception d'applications Web3 et de solutions pour l'écosystème Pi Network, dans le respect des exigences techniques officielles de chaque plateforme.",
      benefits: [
        "Une intégration respectueuse des exigences officielles",
        "Des marketplaces et services connectés aux écosystèmes blockchain",
        "Une conception sérieuse, centrée sur la sécurité des utilisateurs",
      ],
      features: [
        "Conception d'applications Web3",
        "Intégration de fonctionnalités blockchain",
        "Développement de solutions pour Pi Network",
        "Intégration de la connexion Pi lorsque compatible",
        "Intégration de paiements Pi selon les exigences techniques officielles",
        "Marketplaces intégrées à des écosystèmes blockchain",
      ],
    },
    en: {
      title: "Web3 & Pi Network",
      summary: "Blockchain applications and Web3 solutions.",
      description:
        "Design of Web3 applications and solutions for the Pi Network ecosystem, in line with the official technical requirements of each platform.",
      benefits: [
        "Integrations that respect official requirements",
        "Marketplaces and services connected to blockchain ecosystems",
        "Careful design focused on user security",
      ],
      features: [
        "Web3 application design",
        "Blockchain feature integration",
        "Solutions for Pi Network",
        "Pi login integration where compatible",
        "Pi payment integration according to official technical requirements",
        "Marketplaces integrated with blockchain ecosystems",
      ],
    },
  },
  {
    slug: "design",
    fr: {
      title: "Design et conception",
      summary: "Interfaces modernes et identité visuelle.",
      description:
        "Des interfaces claires et élégantes, des maquettes aux prototypes interactifs, pour que vos produits numériques soient aussi agréables à utiliser que beaux à regarder.",
      benefits: [
        "Des parcours utilisateurs simples et intuitifs",
        "Une identité visuelle cohérente sur tous vos supports",
        "Des prototypes pour valider vos idées avant le développement",
      ],
      features: [
        "Conception UI/UX",
        "Maquettes d'applications",
        "Prototypes interactifs",
        "Design de tableaux de bord",
        "Conception d'interfaces mobiles",
        "Identité visuelle et logos",
      ],
    },
    en: {
      title: "Design & digital creation",
      summary: "Modern interfaces and visual identity.",
      description:
        "Clear, elegant interfaces, from mockups to interactive prototypes, so your digital products are as pleasant to use as they are to look at.",
      benefits: [
        "Simple, intuitive user journeys",
        "A consistent visual identity across all your materials",
        "Prototypes to validate your ideas before development",
      ],
      features: [
        "UI/UX design",
        "Application mockups",
        "Interactive prototypes",
        "Dashboard design",
        "Mobile interface design",
        "Visual identity and logos",
      ],
    },
  },
  {
    slug: "maintenance",
    fr: {
      title: "Maintenance et accompagnement",
      summary: "Optimisation et évolution de vos projets.",
      description:
        "Un suivi technique pour garder votre site ou votre plateforme performant, sécurisé et à jour, et le faire évoluer au rythme de votre activité.",
      benefits: [
        "Un site qui reste rapide, à jour et fiable",
        "Des problèmes techniques résolus rapidement",
        "Un accompagnement continu pour faire évoluer votre projet",
      ],
      features: [
        "Maintenance de sites web",
        "Amélioration de plateformes existantes",
        "Correction de problèmes techniques",
        "Optimisation des performances",
        "Accompagnement de projets",
        "Évolutions et nouvelles fonctionnalités",
      ],
    },
    en: {
      title: "Maintenance & support",
      summary: "Optimisation and evolution of your projects.",
      description:
        "Ongoing technical care to keep your website or platform fast, secure and up to date, and to evolve it as your business grows.",
      benefits: [
        "A site that stays fast, current and reliable",
        "Technical issues fixed quickly",
        "Continuous support to grow your project",
      ],
      features: [
        "Website maintenance",
        "Improvement of existing platforms",
        "Technical issue resolution",
        "Performance optimisation",
        "Project support",
        "New features and enhancements",
      ],
    },
  },
];

export type ProjectText = {
  domain: string;
  summary: string;
  description: string;
  problem: string;
  features: string[];
};

// ⚠ Statut par défaut = « en développement » : aucun projet n'est présenté comme
// terminé tant que le propriétaire ne l'a pas confirmé dans l'administration.
export const PROJECTS_SEED: {
  slug: string;
  name: string;
  status: "finished" | "in_development" | "prototype";
  fr: ProjectText;
  en: ProjectText;
}[] = [
  {
    slug: "learning-local",
    name: "Learning Local",
    status: "in_development",
    fr: {
      domain: "Éducation · Intelligence artificielle",
      summary: "Plateforme d'apprentissage avec professeurs virtuels et intelligence artificielle.",
      description:
        "Une plateforme d'apprentissage qui intègre des professeurs virtuels et l'intelligence artificielle pour accompagner les apprenants.",
      problem: "Rendre l'accompagnement pédagogique plus accessible grâce à des professeurs virtuels.",
      features: ["Professeurs virtuels", "Intelligence artificielle intégrée", "Plateforme d'apprentissage en ligne"],
    },
    en: {
      domain: "Education · Artificial intelligence",
      summary: "Learning platform with virtual teachers and artificial intelligence.",
      description:
        "A learning platform that integrates virtual teachers and artificial intelligence to support learners.",
      problem: "Making educational support more accessible through virtual teachers.",
      features: ["Virtual teachers", "Built-in artificial intelligence", "Online learning platform"],
    },
  },
  {
    slug: "bati-market",
    name: "Bati Market",
    status: "in_development",
    fr: {
      domain: "Marketplace · Construction",
      summary: "Marketplace de matériaux et équipements de construction.",
      description:
        "Une marketplace spécialisée dans les matériaux et les équipements de construction, pensée pour mettre en relation vendeurs et acheteurs du secteur.",
      problem: "Faciliter la recherche et l'achat de matériaux et d'équipements de construction.",
      features: ["Matériaux de construction", "Équipements de construction", "Fonctionnement en marketplace"],
    },
    en: {
      domain: "Marketplace · Construction",
      summary: "Marketplace for construction materials and equipment.",
      description:
        "A marketplace specialised in construction materials and equipment, designed to connect sellers and buyers in the sector.",
      problem: "Making it easier to find and buy construction materials and equipment.",
      features: ["Construction materials", "Construction equipment", "Marketplace model"],
    },
  },
  {
    slug: "donestudio",
    name: "DoneStudio",
    status: "in_development",
    fr: {
      domain: "Vidéo · Intelligence artificielle",
      summary: "Plateforme de création et de production vidéo assistée par intelligence artificielle.",
      description:
        "Une plateforme de création et de production vidéo qui s'appuie sur l'intelligence artificielle pour assister les créateurs.",
      problem: "Simplifier la création et la production de contenus vidéo grâce à l'assistance de l'IA.",
      features: ["Création vidéo", "Production vidéo", "Assistance par intelligence artificielle"],
    },
    en: {
      domain: "Video · Artificial intelligence",
      summary: "AI-assisted video creation and production platform.",
      description:
        "A video creation and production platform that relies on artificial intelligence to assist creators.",
      problem: "Simplifying video content creation and production with the help of AI.",
      features: ["Video creation", "Video production", "Artificial intelligence assistance"],
    },
  },
];

export const SETTINGS_DEFAULTS: Record<string, string> = {
  contact_email: "",
  whatsapp: "", // numéro au format international, ex. 22901234567
  social_linkedin: "",
  social_github: "",
  social_x: "",
  social_facebook: "",
  social_instagram: "",
  social_youtube: "",
  timezone_label: "WAT (UTC+1)",
  hours_fr: "",
  hours_en: "",
  founder_photo_id: "",
  founder_name: "",
  founder_title_fr: "",
  founder_title_en: "",
  pay_mtn: "+229 623 532 24",
  pay_moov: "+229 656 953 25",
  pay_holder: "",
  pay_note: "",
};
