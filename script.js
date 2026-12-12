// ---------------------------------------------------------------------------
// Almacenamiento local con tolerancia a fallos (modo privado, almacenamiento bloqueado, etc.)
// ---------------------------------------------------------------------------
function storageGet(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function storageSet(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* almacenamiento no disponible: la preferencia no se recordará entre visitas */
  }
}
function storageRemove(key) {
  try {
    localStorage.removeItem(key);
  } catch { /* no-op */ }
}

// ---------------------------------------------------------------------------
// Panel de accesibilidad: tema, tamaño de texto, contraste y movimiento
// ---------------------------------------------------------------------------
const A11Y_KEYS = {
  theme: 'a11y-theme',
  fontSize: 'a11y-fontsize',
  contrast: 'a11y-contrast',
  motion: 'a11y-motion'
};

function applyTheme(mode) {
  if (mode === 'light' || mode === 'dark') {
    document.documentElement.setAttribute('data-theme', mode);
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
  document.querySelectorAll('#themeSegmented button').forEach(btn => {
    btn.classList.toggle('is-active', btn.dataset.themeValue === (mode || 'auto'));
  });
}

function applyFontSize(size) {
  if (size === 'large' || size === 'xlarge') {
    document.documentElement.setAttribute('data-a11y-fontsize', size);
  } else {
    document.documentElement.removeAttribute('data-a11y-fontsize');
  }
  document.querySelectorAll('#fontSizeSegmented button').forEach(btn => {
    btn.classList.toggle('is-active', btn.dataset.fontsizeValue === (size || 'normal'));
  });
}

function applyContrast(on) {
  document.documentElement.classList.toggle('a11y-high-contrast', !!on);
  const el = document.getElementById('contrastToggle');
  if (el) el.setAttribute('aria-checked', String(!!on));
}

function applyMotion(on) {
  document.documentElement.classList.toggle('a11y-reduce-motion', !!on);
  const el = document.getElementById('motionToggle');
  if (el) el.setAttribute('aria-checked', String(!!on));
}

// Estado inicial, a partir de lo guardado (o valores por defecto la primera vez)
applyTheme(storageGet(A11Y_KEYS.theme) || 'auto');
applyFontSize(storageGet(A11Y_KEYS.fontSize) || 'normal');
applyContrast(storageGet(A11Y_KEYS.contrast) === '1');
applyMotion(storageGet(A11Y_KEYS.motion) === '1');

document.querySelectorAll('#themeSegmented button').forEach(btn => {
  btn.addEventListener('click', () => {
    const mode = btn.dataset.themeValue;
    applyTheme(mode);
    storageSet(A11Y_KEYS.theme, mode);
  });
});

document.querySelectorAll('#fontSizeSegmented button').forEach(btn => {
  btn.addEventListener('click', () => {
    const size = btn.dataset.fontsizeValue;
    applyFontSize(size);
    storageSet(A11Y_KEYS.fontSize, size);
  });
});

const contrastToggle = document.getElementById('contrastToggle');
if (contrastToggle) {
  contrastToggle.addEventListener('click', () => {
    const next = contrastToggle.getAttribute('aria-checked') !== 'true';
    applyContrast(next);
    storageSet(A11Y_KEYS.contrast, next ? '1' : '0');
  });
}

const motionToggle = document.getElementById('motionToggle');
if (motionToggle) {
  motionToggle.addEventListener('click', () => {
    const next = motionToggle.getAttribute('aria-checked') !== 'true';
    applyMotion(next);
    storageSet(A11Y_KEYS.motion, next ? '1' : '0');
  });
}

const a11yResetBtn = document.getElementById('a11yReset');
if (a11yResetBtn) {
  a11yResetBtn.addEventListener('click', () => {
    Object.values(A11Y_KEYS).forEach(storageRemove);
    applyTheme('auto');
    applyFontSize('normal');
    applyContrast(false);
    applyMotion(false);
  });
}

// Abrir/cerrar el panel flotante
const a11yFab = document.getElementById('a11yFab');
const a11yPanel = document.getElementById('a11yPanel');
const a11yPanelClose = document.getElementById('a11yPanelClose');

function openA11yPanel() {
  a11yPanel.classList.add('open');
  a11yPanel.setAttribute('aria-hidden', 'false');
  a11yFab.classList.add('is-open');
  a11yFab.setAttribute('aria-expanded', 'true');
}
function closeA11yPanel() {
  a11yPanel.classList.remove('open');
  a11yPanel.setAttribute('aria-hidden', 'true');
  a11yFab.classList.remove('is-open');
  a11yFab.setAttribute('aria-expanded', 'false');
}
if (a11yFab && a11yPanel) {
  a11yFab.addEventListener('click', () => {
    a11yPanel.classList.contains('open') ? closeA11yPanel() : openA11yPanel();
  });
  a11yPanelClose.addEventListener('click', closeA11yPanel);
  document.addEventListener('click', (e) => {
    if (a11yPanel.classList.contains('open') && !a11yPanel.contains(e.target) && !a11yFab.contains(e.target)) {
      closeA11yPanel();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && a11yPanel.classList.contains('open')) closeA11yPanel();
  });
}

// Navbar: fondo al hacer scroll + menú móvil
const navbar = document.getElementById('navbar');
const menuToggle = document.getElementById('menuToggle');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 10);
});

menuToggle.addEventListener('click', () => {
  navbar.classList.toggle('menu-open');
  menuToggle.classList.toggle('open');
});

navbar.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', () => {
    navbar.classList.remove('menu-open');
    menuToggle.classList.remove('open');
  });
});

// Año dinámico en el footer
document.getElementById('year').textContent = new Date().getFullYear();

// ---------------------------------------------------------------------------
// Nav: resalta la sección activa al hacer scroll
// ---------------------------------------------------------------------------
const navAnchors = navbar.querySelectorAll('.nav-links a');
const navSections = Array.from(navAnchors)
  .map(a => document.querySelector(a.getAttribute('href')))
  .filter(Boolean);

const navObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    const link = navbar.querySelector(`.nav-links a[href="#${entry.target.id}"]`);
    if (!link) return;
    if (entry.isIntersecting) {
      navAnchors.forEach(a => a.classList.remove('active'));
      link.classList.add('active');
    }
  });
}, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

navSections.forEach(section => navObserver.observe(section));

// ---------------------------------------------------------------------------
// Hero: terminal con efecto de escritura
// ---------------------------------------------------------------------------
const terminalCode = document.getElementById('terminalCode');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const terminalLines = [
  { text: '$ whoami', prompt: true },
  { text: 'const carlos = {' },
  { text: '  role: "Full Stack Developer",' },
  { text: '  web: ["React Native", "Node.js", "Angular", "Spring Boot"],' },
  { text: '  gamedev: ["Unity", "C#", "Blender"],' },
  { text: '  master: "Tecnologías Web, Cloud & Apps Móviles"' },
  { text: '};' }
];

if (terminalCode) {
  if (prefersReducedMotion) {
    terminalCode.innerHTML = terminalLines
      .map(l => `<div class="term-line${l.prompt ? ' term-prompt' : ''}">${l.text}</div>`)
      .join('') + '<span class="term-cursor"></span>';
  } else {
    const cursor = document.createElement('span');
    cursor.className = 'term-cursor';
    terminalCode.appendChild(cursor);

    let lineIndex = 0;
    let charIndex = 0;
    let activeLineEl = null;

    function typeStep() {
      if (lineIndex >= terminalLines.length) return;
      const line = terminalLines[lineIndex];
      if (charIndex === 0) {
        activeLineEl = document.createElement('div');
        activeLineEl.className = 'term-line' + (line.prompt ? ' term-prompt' : '');
        terminalCode.insertBefore(activeLineEl, cursor);
      }
      charIndex++;
      activeLineEl.textContent = line.text.slice(0, charIndex);
      if (charIndex >= line.text.length) {
        lineIndex++;
        charIndex = 0;
        setTimeout(typeStep, line.prompt ? 420 : 160);
      } else {
        setTimeout(typeStep, 16 + Math.random() * 28);
      }
    }
    setTimeout(typeStep, 500);
  }
}

// ---------------------------------------------------------------------------
// PROYECTOS: datos
// ---------------------------------------------------------------------------
const projects = [
  {
    id: 'quizviu',
    category: 'web',
    featured: true,
    badge: 'Trabajo Fin de Máster',
    title: 'QuizViu',
    tagline: 'Plataforma de cuestionarios interactivos en tiempo real, alternativa abierta a Kahoot para la UV.',
    meta: 'Repositorio privado · proyecto académico UV',
    tags: ['Node.js', 'Express', 'Socket.IO', 'React Native', 'Expo', 'MySQL', 'Jest'],
    description: [
      'QuizViu es una plataforma de cuestionarios interactivos en tiempo real, pensada como alternativa a plataformas comerciales como Kahoot, Quizizz o Socrative. Es de código abierto, se autoaloja y la opera la propia Universitat de València, así que los datos del alumnado y la infraestructura quedan bajo control de la universidad.',
      'El alumnado participa con un código PIN sin instalar nada. Hay roles diferenciados para alumnado, profesorado y administración, y una única base de código para web, iOS y Android gracias a React Native y Expo.',
      'El backend usa Node.js, Express y Socket.IO para gestionar las salas en tiempo real. MySQL guarda las cuentas de usuario, mientras que los cuestionarios, las preguntas y las imágenes se guardan como ficheros JSON en el propio servidor, una estructura simple que evita mantener una segunda base de datos solo para el contenido.',
      'Dos algoritmos destacan en la implementación. El barajado reproducible usa el PIN de la sala como única fuente de aleatoriedad, así que todos los dispositivos conectados ven el mismo orden de preguntas sin sincronizar estado entre ellos. El revelado condicionado evita que la respuesta correcta llegue al cliente hasta que todos han respondido o se agota el tiempo, para que nadie pueda verla mirando el tráfico de red.',
      'El proyecto está validado con 129 pruebas automatizadas sin fallos (Jest y Supertest en el backend, React Native Testing en el frontend) y una puntuación de usabilidad SUS de 85 sobre 100, por encima del umbral de referencia de 68.'
    ],
    images: [
      { src: 'assets/projects/quizviu/01-inicio.png', alt: 'Pantalla de bienvenida de QuizViu' },
      { src: 'assets/projects/quizviu/02-login.png', alt: 'Login diferenciado por rol en QuizViu' },
      { src: 'assets/projects/quizviu/03-sala.png', alt: 'Sala en tiempo real con código PIN en QuizViu' },
      { src: 'assets/projects/quizviu/04-pregunta.png', alt: 'Pantalla de pregunta estilo Kahoot en QuizViu' },
      { src: 'assets/projects/quizviu/05-resultados.png', alt: 'Marcador de resultados en QuizViu' }
    ],
    video: { type: 'local', src: 'assets/projects/quizviu/demo.mp4' },
    links: [{ label: 'Ver demo en vivo', href: 'https://histoaps.uv.es/tests/' }]
  },
  {
    id: 'medicloud',
    category: 'web',
    badge: 'Máster TWCAM · proyecto académico',
    title: 'MediCloud',
    tagline: 'Sistema de gestión de urgencias hospitalarias con arquitectura de microservicios.',
    meta: 'Repositorio privado · proyecto académico, aún sin publicar',
    tags: ['Spring Boot 3', 'Spring Cloud', 'Eureka', 'RabbitMQ', 'WebFlux / SSE', 'JWT', 'Docker'],
    description: [
      'MediCloud es un sistema de gestión de urgencias hospitalarias construido como una arquitectura de microservicios con Spring Boot 3 y Spring Cloud.',
      'El Config Server y el Discovery Server (Eureka) gestionan la infraestructura, mientras que el API Gateway centraliza el enrutamiento y aplica seguridad mediante JWT. El Auth Service gestiona la autenticación y los roles del personal médico.',
      'El servicio de Triaje lleva el CRUD principal de pacientes y publica eventos de urgencia a RabbitMQ. El servicio de Atención consume esos eventos de forma asíncrona y simula la atención médica según la gravedad (leve, grave, crítico), recopilando métricas de supervisión.',
      'La Telemetría emite constantes vitales en tiempo real usando Spring WebFlux y Server-Sent Events. Todo el sistema está orquestado con Docker Compose.'
    ],
    images: [
      { src: 'assets/projects/medicloud/architecture.svg', alt: 'Arquitectura de microservicios de MediCloud' }
    ],
    video: null,
    links: []
  },
  {
    id: 'reacting-fallas',
    category: 'web',
    badge: 'Máster TWCAM · proyecto en equipo',
    title: 'Reacting Falles',
    tagline: 'Guía móvil para las Fallas de València con mapa en tiempo real y datos abiertos del ayuntamiento.',
    meta: 'Proyecto en equipo (2 personas) · repositorio académico UV, no público',
    tags: ['React Native', 'Expo', 'Redux Toolkit', 'React Native Maps', 'GeoJSON', 'i18next'],
    description: [
      'Reacting Falles es una guía móvil para las Fallas de València desarrollada en equipo con React Native y Expo, usando datos del Portal de Datos Abiertos del Ayuntamiento de València.',
      'Incluye un listado y un mapa interactivo (React Native Maps y GeoJSON) con los monumentos falleros, las carpas y las calles cortadas, con ordenación por proximidad real calculada con la fórmula de Haversine.',
      'Tiene un escáner de códigos QR alineado con la iniciativa "QR Inclusivo Fallas 2026", que da acceso a contenidos de accesibilidad como lectura fácil, lengua de signos y audiodescripciones.',
      'La interfaz sigue Material Design 3 con tema claro y oscuro, y soporta 14 idiomas gracias a i18next. El estado global se gestiona con Redux Toolkit organizado en slices, y la persistencia local usa AsyncStorage.'
    ],
    images: [
      { src: 'assets/projects/reacting-fallas/01-login.png', alt: 'Login de Reacting Falles' },
      { src: 'assets/projects/reacting-fallas/02-home.png', alt: 'Pantalla de inicio de Reacting Falles' },
      { src: 'assets/projects/reacting-fallas/03-lista.png', alt: 'Listado de fallas en Reacting Falles' },
      { src: 'assets/projects/reacting-fallas/04-detalle.png', alt: 'Detalle de una falla en Reacting Falles' },
      { src: 'assets/projects/reacting-fallas/05-mapa.png', alt: 'Mapa interactivo de Reacting Falles' },
      { src: 'assets/projects/reacting-fallas/06-camara-qr.png', alt: 'Escáner de códigos QR de Reacting Falles' },
      { src: 'assets/projects/reacting-fallas/07-perfil.png', alt: 'Perfil de usuario de Reacting Falles' }
    ],
    imagesMobile: true,
    video: { type: 'local', src: 'assets/projects/reacting-fallas/demo.mp4' },
    links: []
  },
  {
    id: 'huellas-valencia',
    category: 'web',
    badge: 'Máster TWCAM · proyecto académico',
    title: 'Huellas Valencia',
    tagline: 'Plataforma de adopción de mascotas con API REST hecha desde cero y frontend en Angular.',
    meta: 'Repositorio académico UV, no público',
    tags: ['Angular', 'Angular Material', 'Java Servlets', 'REST API', 'Gson', 'JUnit'],
    description: [
      'Huellas Valencia es una plataforma de adopción de mascotas, el proyecto combinado de las asignaturas de Programación del lado del servidor y Programación del lado del cliente y visualización.',
      'El backend implementa una API REST desde cero con Servlets Java, sin depender de un framework como Spring. Está organizado en capas de negocio y endpoints, con Gson para serializar JSON y Log4j para el registro de eventos. Cada recurso (animales, adoptantes, solicitudes de adopción, visitas, empleados, usuarios) tiene su propia clase de excepciones y su propio juego de pruebas unitarias con JUnit.',
      'El frontend es una SPA en Angular con Angular Material: catálogo de mascotas con filtros, ficha de cada animal, formulario de adopción, calendario de visitas, registro de adoptantes y login diferenciado por tipo de usuario.'
    ],
    images: [
      { src: 'assets/projects/huellas-valencia/01-inicio.jpg', alt: 'Página de inicio de Huellas Valencia' },
      { src: 'assets/projects/huellas-valencia/02-nosotros.jpg', alt: 'Página Nosotros de Huellas Valencia' },
      { src: 'assets/projects/huellas-valencia/03-login.jpg', alt: 'Modal de inicio de sesión de Huellas Valencia' },
      { src: 'assets/projects/huellas-valencia/04-contacto.jpg', alt: 'Página de contacto de Huellas Valencia' }
    ],
    video: null,
    links: []
  },
  {
    id: 'plataforma-formacion',
    category: 'web',
    badge: null,
    title: 'Plataforma de formación digital',
    tagline: 'Backend de una plataforma de formación sobre liderazgo y bienestar en teletrabajo.',
    meta: 'IRTIC / IDOCAL · proyecto de investigación, no público',
    tags: ['Node.js', 'API REST', 'Backend'],
    description: [
      'Backend de un proyecto de formación digital enfocado al liderazgo y el bienestar en el teletrabajo, desarrollado en el IRTIC junto al IDOCAL.',
      'Mi trabajo se centró en la lógica de servidor, la API y la gestión de datos para una aplicación interactiva multiplataforma, pensada para funcionar tanto en web como en móvil.'
    ],
    images: [],
    video: null,
    links: []
  },
  {
    id: 'cueva-ibera',
    category: 'game',
    badge: null,
    title: 'Cueva íbera virtual',
    tagline: 'Experiencia interactiva 3D en Unity para la recreación virtual de una cueva íbera.',
    meta: 'IRTIC · investigación',
    tags: ['Unity', 'Blender', '3D'],
    description: [
      'Experiencia interactiva 3D desarrollada en Unity para el IRTIC, orientada a la recreación virtual de una cueva íbera.',
      'Implementé un recorrido navegable por el entorno, la integración y configuración de los elementos 3D, y el diseño y organización de la escena, usando Blender para adaptar los recursos 3D.'
    ],
    images: [],
    video: null,
    links: []
  },
  {
    id: 'body-breakout',
    category: 'game',
    badge: null,
    title: 'Body Breakout',
    tagline: 'Videojuego móvil arcade en Unity 2D, con modo Supervivencia y guardado de progreso.',
    meta: 'CachoCreativo · Ago-Oct 2024',
    tags: ['Unity', 'C#', 'Mobile'],
    description: [
      'Body Breakout es un videojuego móvil arcade desarrollado como proyecto personal en colaboración con un compañero del sector, usando Unity 2D como motor principal. El jugador absorbe y lanza bolas para romper bloques a través de niveles con distintos obstáculos, además de un modo Supervivencia donde el objetivo es aguantar el mayor número de rondas posible.',
      'Implementé el sistema de movimiento del personaje y de las bolas con el motor de físicas de Unity 2D, ajustando la fuerza de impacto, la dirección y el rebote. También el sistema de colisiones con los bloques, donde cada tipo reacciona de forma distinta (rebote, absorción o rotura) usando capas y tags, con bloques especiales de más resistencia o puntos extra.',
      'En el modo Supervivencia desarrollé un sistema de reaparición de bloques que genera obstáculos de forma dinámica, con intervalos de tiempo y probabilidades que varían según el progreso del jugador, además de un sistema de estadísticas y puntuación máxima en tiempo real.',
      'También diseñé la interfaz de usuario (menús, botones, transiciones de nivel) con animaciones y feedback visual, y un sistema de guardado con PlayerPrefs para conservar el progreso, las estadísticas y las preferencias del jugador entre sesiones.'
    ],
    images: [
      { src: 'assets/projects/body-breakout/01-menu.webp', alt: 'Menú principal de Body Breakout' },
      { src: 'assets/projects/body-breakout/02-gameplay.webp', alt: 'Gameplay de Body Breakout' },
      { src: 'assets/projects/body-breakout/03-gameplay.webp', alt: 'Nivel de Body Breakout' },
      { src: 'assets/projects/body-breakout/04-gameplay.webp', alt: 'Modo supervivencia de Body Breakout' }
    ],
    video: { type: 'youtube', src: 'https://www.youtube.com/embed/zean1Zq3lbQ' },
    links: []
  },
  {
    id: 'mystic-forge',
    category: 'game',
    badge: 'Trabajo de Fin de Grado',
    title: 'Mystic Forge',
    tagline: 'Interfaz de personalización de avatar accesible para pacientes en rehabilitación neurológica.',
    meta: 'LabLENI · Feb-Jun 2024',
    tags: ['Unity', 'Accesibilidad', 'SUS / ANOVA'],
    description: [
      'Mystic Forge fue mi Trabajo de Fin de Grado en LabLENI. El objetivo era desarrollar un menú de personalización de avatar accesible y adaptado para pacientes con daño cerebral en rehabilitación neurológica, con un acabado profesional que pudiera integrarse en un videojuego serio real.',
      'El desarrollo se organizó en cinco fases: pruebas de interfaz para elegir la más intuitiva, diseño y desarrollo de esa interfaz (validada por el hospital colaborador), desarrollo completo del menú con pruebas internas en la empresa, implementación de mejoras con una prueba externa a 50 personas, y la implementación y validación final.',
      'Se usó Unity para el desarrollo y herramientas de análisis estadístico como ANOVA para interpretar los resultados. La evaluación se hizo con 50 personas repartidas en cinco grupos (pacientes, terapeutas, programadores, estudiantes y personas externas) mediante encuestas System Usability Scale (SUS).',
      'Todos los grupos superaron el umbral de referencia de 68. El grupo de pacientes obtuvo una mediana de 83,5, con resultados entre 70 y 100. Los programadores senior fueron el grupo más exigente, algo esperable por su experiencia. El grupo de terapeutas dio la mejor puntuación media, 94, lo que refuerza la efectividad y aceptación de la interfaz entre los profesionales que trabajan directamente con los pacientes.'
    ],
    images: [
      { src: 'assets/projects/mystic-forge/01-interfaz.png', alt: 'Interfaz de personalización de avatar de Mystic Forge' },
      { src: 'assets/projects/mystic-forge/02-interfaz.png', alt: 'Opciones de personalización en Mystic Forge' },
      { src: 'assets/projects/mystic-forge/03-interfaz.png', alt: 'Avatar personalizado en Mystic Forge' }
    ],
    video: { type: 'youtube', src: 'https://www.youtube.com/embed/TvVgkPcStCA' },
    links: []
  },
  {
    id: 'nrhb-minigames',
    category: 'game',
    badge: null,
    title: 'Minijuegos de neurorehabilitación',
    tagline: 'Cuatro minijuegos en Unity para un videojuego de rehabilitación cognitiva.',
    meta: 'LabLENI · Nov 2023-Feb 2024',
    tags: ['Unity', 'C#', 'Serious Games'],
    description: [
      'Cuatro minijuegos desarrollados en Unity para un videojuego orientado a pacientes con daño cerebral en tratamiento de neurorehabilitación. Mi papel se centró en la programación, mientras que el apartado artístico lo aportó la empresa.',
      'Trilero es el juego clásico de encontrar la bola bajo uno de varios vasos, que ayuda a mejorar la atención, la memoria de trabajo, la percepción visual y la coordinación mano-ojo.',
      'Memory consiste en encontrar las parejas de cartas iguales en el menor tiempo posible, trabajando la memoria visual, la atención y la planificación.',
      'En Panadería hay que sacar el pan del horno en el momento justo contando mentalmente el tiempo de cocción, lo que entrena la percepción del tiempo, la atención sostenida y el control motor fino.',
      'En Granja hay que abrir la puerta del corral para salvar al animal correcto sin dejar que se cuele otro, trabajando la atención selectiva, la planificación y el control inhibitorio.'
    ],
    images: [
      { src: 'assets/projects/nrhb-minigames/01-trilero.png', alt: 'Minijuego Trilero de rehabilitación cognitiva' },
      { src: 'assets/projects/nrhb-minigames/02-memory.png', alt: 'Minijuego Memory' },
      { src: 'assets/projects/nrhb-minigames/03-panaderia.png', alt: 'Minijuego de la Panadería' },
      { src: 'assets/projects/nrhb-minigames/04-granja.png', alt: 'Minijuego de la Granja' }
    ],
    video: null,
    links: []
  }
];

// ---------------------------------------------------------------------------
// PROYECTOS: render de tarjetas compactas
// ---------------------------------------------------------------------------
const webGrid = document.getElementById('projectsWeb');
const gameGrid = document.getElementById('projectsGame');

projects.forEach(project => {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'project-card-mini reveal'
    + (project.category === 'game' ? ' is-game' : '')
    + (project.featured ? ' is-featured' : '');

  const badgeHtml = project.badge ? `<span class="project-badge${project.category === 'game' ? ' project-badge-game' : ''}">${project.badge}</span>` : '';
  const tagsHtml = project.tags.slice(0, 4).map(t => `<span>${t}</span>`).join('');
  const starHtml = project.featured ? '<span class="project-card-mini-star">★ Proyecto destacado</span>' : '';

  card.innerHTML = `
    ${starHtml}
    ${badgeHtml}
    <h4>${project.title}</h4>
    <p>${project.tagline}</p>
    <div class="tags">${tagsHtml}</div>
    <span class="project-card-mini-cta">Ver detalles →</span>
  `;

  card.addEventListener('click', () => openProjectModal(project));

  (project.category === 'game' ? gameGrid : webGrid).appendChild(card);
});

// ---------------------------------------------------------------------------
// PROYECTOS: modal de detalle
// ---------------------------------------------------------------------------
const projectModal = document.getElementById('projectModal');
const modalPanel = document.querySelector('.project-modal-panel');
const modalBackdrop = document.getElementById('projectModalBackdrop');
const modalClose = document.getElementById('projectModalClose');
let lastFocusedEl = null;
const modalBadge = document.getElementById('modalBadge');
const modalTitle = document.getElementById('modalTitle');
const modalMeta = document.getElementById('modalMeta');
const modalMedia = document.getElementById('modalMedia');
const modalDescription = document.getElementById('modalDescription');
const modalTags = document.getElementById('modalTags');
const modalLinks = document.getElementById('modalLinks');

function openProjectModal(project) {
  modalBadge.textContent = project.badge || '';
  modalBadge.style.display = project.badge ? 'inline-block' : 'none';
  modalBadge.className = 'project-badge' + (project.category === 'game' ? ' project-badge-game' : '');

  modalTitle.textContent = project.title;
  modalMeta.textContent = project.meta;

  let mediaHtml = '';
  if (project.video) {
    if (project.video.type === 'youtube') {
      mediaHtml += `<iframe src="${project.video.src}" title="Vídeo de ${project.title}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    } else {
      mediaHtml += `<video controls preload="metadata" src="${project.video.src}"></video>`;
    }
  }
  if (project.images && project.images.length) {
    const galleryClass = 'modal-gallery' + (project.imagesMobile ? ' is-mobile' : '');
    mediaHtml += `<div class="${galleryClass}">${project.images.map(img => `<img src="${img.src}" alt="${img.alt}" loading="lazy">`).join('')}</div>`;
  }
  modalMedia.innerHTML = mediaHtml;

  modalDescription.innerHTML = project.description.map(p => `<p>${p}</p>`).join('');

  modalTags.innerHTML = project.tags.map(t => `<span>${t}</span>`).join('');

  modalLinks.innerHTML = project.links.map(l => `<a href="${l.href}" target="_blank" rel="noopener noreferrer">${l.label} →</a>`).join('');

  lastFocusedEl = document.activeElement;

  projectModal.classList.add('open');
  projectModal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  modalPanel.focus();

  // Enlace directo: permite compartir la URL de este proyecto en concreto
  history.replaceState(null, '', '#proyecto=' + project.id);
}

function closeProjectModal() {
  projectModal.classList.remove('open');
  projectModal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
  modalMedia.innerHTML = ''; // detiene vídeo/iframe al cerrar
  if (lastFocusedEl) lastFocusedEl.focus();
  if (location.hash.startsWith('#proyecto=')) {
    history.replaceState(null, '', '#projects');
  }
}

function getModalFocusable() {
  return Array.from(
    modalPanel.querySelectorAll('a[href], button, [tabindex]:not([tabindex="-1"])')
  ).filter(el => el.offsetParent !== null);
}

modalClose.addEventListener('click', closeProjectModal);
modalBackdrop.addEventListener('click', closeProjectModal);
document.addEventListener('keydown', (e) => {
  if (!projectModal.classList.contains('open')) return;
  if (e.key === 'Escape') {
    closeProjectModal();
    return;
  }
  if (e.key === 'Tab') {
    const focusable = getModalFocusable();
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const focusInsideModal = modalPanel.contains(document.activeElement) && document.activeElement !== modalPanel;
    if (!focusInsideModal) {
      // El foco sigue en el propio panel (justo al abrir): entra en el primer/último elemento real
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    } else if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
});

// Enlace directo: si la URL ya trae #proyecto=id, abre ese proyecto al cargar
(function openProjectFromUrl() {
  const match = location.hash.match(/^#proyecto=(.+)$/);
  if (!match) return;
  const project = projects.find(p => p.id === decodeURIComponent(match[1]));
  if (project) {
    scrollToHash('#projects');
    openProjectModal(project);
  }
})();

// ---------------------------------------------------------------------------
// Paleta de comandos (Ctrl+K)
// ---------------------------------------------------------------------------
const cmdk = document.getElementById('cmdk');
const cmdkBackdrop = document.getElementById('cmdkBackdrop');
const cmdkInput = document.getElementById('cmdkInput');
const cmdkList = document.getElementById('cmdkList');
const cmdkTrigger = document.getElementById('cmdkTrigger');
let cmdkLastFocusedEl = null;
let cmdkActiveIndex = 0;
let cmdkFiltered = [];

function scrollToHash(hash) {
  const el = document.querySelector(hash);
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}

const cmdkCommands = [
  { group: 'Navegación', icon: '→', label: 'Ir a Inicio', sub: 'sección', action: () => scrollToHash('#home') },
  { group: 'Navegación', icon: '→', label: 'Ir a Sobre mí', sub: 'sección', action: () => scrollToHash('#about') },
  { group: 'Navegación', icon: '→', label: 'Ir a Skills', sub: 'sección', action: () => scrollToHash('#skills') },
  { group: 'Navegación', icon: '→', label: 'Ir a Proyectos', sub: 'sección', action: () => scrollToHash('#projects') },
  { group: 'Navegación', icon: '→', label: 'Ir a Experiencia', sub: 'sección', action: () => scrollToHash('#experience') },
  { group: 'Navegación', icon: '→', label: 'Ir a Contacto', sub: 'sección', action: () => scrollToHash('#contact') },
  ...projects.map(p => ({
    group: 'Proyectos',
    icon: '◆',
    game: p.category === 'game',
    label: p.title,
    sub: p.tagline,
    action: () => { scrollToHash('#projects'); openProjectModal(p); }
  })),
  { group: 'Acciones', icon: '↓', label: 'Descargar CV', sub: 'PDF', action: () => {
    const a = document.createElement('a');
    a.href = 'assets/cv/CV_Carlos_Perez_Real.pdf';
    a.download = '';
    a.click();
  }},
  { group: 'Acciones', icon: '@', label: 'Enviar email', sub: 'carlosp2329@gmail.com', action: () => { window.location.href = 'mailto:carlosp2329@gmail.com'; } },
  { group: 'Acciones', icon: '↗', label: 'Abrir GitHub', sub: 'github.com/carlosp2329', action: () => window.open('https://github.com/carlosp2329', '_blank', 'noopener,noreferrer') },
  { group: 'Acciones', icon: '↗', label: 'Abrir LinkedIn', sub: 'linkedin.com/in/carlos-pérez-real', action: () => window.open('https://www.linkedin.com/in/carlos-pérez-real-8ba549164', '_blank', 'noopener,noreferrer') }
];

function renderCmdkList() {
  const query = cmdkInput.value.trim().toLowerCase();
  cmdkFiltered = cmdkCommands.filter(c =>
    !query || c.label.toLowerCase().includes(query) || (c.sub && c.sub.toLowerCase().includes(query))
  );
  cmdkActiveIndex = 0;

  if (!cmdkFiltered.length) {
    cmdkList.innerHTML = '<div class="cmdk-empty">Sin resultados para "' + cmdkInput.value.trim() + '"</div>';
    return;
  }

  let lastGroup = null;
  cmdkList.innerHTML = cmdkFiltered.map((c, i) => {
    const groupHtml = c.group !== lastGroup ? `<div class="cmdk-group-header">${c.group}</div>` : '';
    lastGroup = c.group;
    return `
      ${groupHtml}
      <div class="cmdk-item${i === 0 ? ' is-active' : ''}${c.game ? ' is-game' : ''}" data-index="${i}">
        <span class="cmdk-item-icon">${c.icon}</span>
        <span class="cmdk-item-label">${c.label}</span>
        <span class="cmdk-item-sub">${c.sub || ''}</span>
      </div>
    `;
  }).join('');

  cmdkList.querySelectorAll('.cmdk-item').forEach(el => {
    el.addEventListener('mouseenter', () => setCmdkActive(Number(el.dataset.index)));
    el.addEventListener('click', () => runCmdkItem(Number(el.dataset.index)));
  });
}

function setCmdkActive(index) {
  cmdkActiveIndex = index;
  cmdkList.querySelectorAll('.cmdk-item').forEach(el => {
    const isActive = Number(el.dataset.index) === index;
    el.classList.toggle('is-active', isActive);
    if (isActive) el.scrollIntoView({ block: 'nearest' });
  });
}

function runCmdkItem(index) {
  const item = cmdkFiltered[index];
  if (!item) return;
  closeCmdk();
  item.action();
}

function openCmdk() {
  cmdkLastFocusedEl = document.activeElement;
  cmdkInput.value = '';
  renderCmdkList();
  cmdk.classList.add('open');
  cmdk.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  cmdkInput.focus();
}

function closeCmdk() {
  cmdk.classList.remove('open');
  cmdk.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
  if (cmdkLastFocusedEl) cmdkLastFocusedEl.focus();
}

cmdkTrigger.addEventListener('click', openCmdk);
cmdkBackdrop.addEventListener('click', closeCmdk);
cmdkInput.addEventListener('input', renderCmdkList);

document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    cmdk.classList.contains('open') ? closeCmdk() : openCmdk();
    return;
  }
  if (!cmdk.classList.contains('open')) return;
  if (e.key === 'Escape') {
    closeCmdk();
  } else if (e.key === 'ArrowDown') {
    e.preventDefault();
    if (cmdkFiltered.length) setCmdkActive((cmdkActiveIndex + 1) % cmdkFiltered.length);
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    if (cmdkFiltered.length) setCmdkActive((cmdkActiveIndex - 1 + cmdkFiltered.length) % cmdkFiltered.length);
  } else if (e.key === 'Enter') {
    e.preventDefault();
    runCmdkItem(cmdkActiveIndex);
  }
});

// ---------------------------------------------------------------------------
// Animación de aparición al hacer scroll (incluye las tarjetas generadas arriba)
// ---------------------------------------------------------------------------
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
