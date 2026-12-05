import { LevelConfig, VocabWord } from '../types';

export const LEVELS: LevelConfig[] = [
  {
    id: "casa",
    name: "Cheém (Río Sagrado)",
    nameEn: "Cheém (Sacred River)",
    icon: "⛵",
    minigame: "Cheém: Aventura sobre el agua",
    minigameEn: "Cheém: River Cleanup Adventure",
    type: "rio",
    resIcon: "🌊",
    tagline: "Navega en tu Cheém maya tradicional y recolecta residuos para purificar el río sagrado",
    taglineEn: "Sail your traditional Mayan Cheém canoe and collect waste to purify the sacred river",
    vocab: [
      { maya: "cheém", es: "canoa / barco", en: "canoe / boat", img: "⛵" },
      { maya: "kay", es: "pez", en: "fish", img: "🐟" },
      { maya: "ja'", es: "agua", en: "water", img: "💧" },
      { maya: "otoch", es: "casa", en: "house", img: "🏠" },
      { maya: "k'iin", es: "sol / día", en: "sun / day", img: "☀️" }
    ],
    hint: "Recolecta 16 residuos (los dorados valen ×2) antes de que acabe el minuto. Esquiva peces sagrados (kay) y troncos que te frenan, aprovecha la flor nikte' (imán) y no dejes escapar 5 residuos.",
    hintEn: "Collect 16 pieces of waste (golden ones count ×2) before the minute ends. Dodge sacred fish (kay) and slowing logs, grab the nikte' flower (magnet), and don't let 5 pieces escape.",
    art: "./assets/aistudio/CHEEM__Aventura_sobre_el_agua_e41c5e12.png",
    companion: {
      id: "guerrero-rio",
      name: "Kaanbal",
      roleEs: "Guerrero del Río Sagrado",
      roleEn: "Sacred River Warrior",
      sprite: "./assets/aistudio/Guerrero_maya_chibi_con_plumas_verdes_dc367399.png",
      tipsEs: [
        "Los residuos con brillo dorado valen ×2: priorízalos para completar el río más rápido.",
        "Los peces (kay) nadan en zigzag y quitan vida; los troncos y rocas solo te frenan un instante.",
        "Atrapa la flor nikte' 🌸 para activar el imán de basura, y vigila que no escapen 5 residuos."
      ],
      tipsEn: [
        "Golden-glowing trash counts ×2: grab them first to clean the river faster.",
        "Sacred fish (kay) swim in zigzag and cost a heart; logs and rocks briefly slow your boat.",
        "Catch the nikte' flower 🌸 for a trash magnet, and stop 5 items from escaping downstream."
      ],
      victoryLineEs: "¡Eres una leyenda del río! Gracias a tu Cheém, el agua (ja') vuelve a brillar y los kay nadan felices.",
      victoryLineEn: "You're a river legend! Thanks to your Cheém, the sacred water (ja') shines pure again.",
      retryLineEs: "¡No sueltes el remo! Esquiva peces (kay) y troncos, y aprovecha la basura dorada ×2.",
      retryLineEn: "Keep paddling! Dodge fish (kay) and logs, and chase golden ×2 waste."
    },
    palette: {
      primary: "#0284c7",
      secondary: "#38bdf8",
      accent: "#f59e0b",
      bgGradient: "from-sky-700 via-cyan-800 to-blue-900"
    }
  },
  {
    id: "escuela",
    name: "La Escuela",
    nameEn: "The School",
    icon: "🏫",
    minigame: "Clasifica la basura",
    minigameEn: "Sort the Waste",
    type: "clasifica",
    resIcon: "♻️",
    tagline: "Aprende la clasificación ambiental de residuos de México",
    taglineEn: "Learn environmental waste sorting to keep the schoolyard clean",
    vocab: [
      { maya: "ja'as", es: "plátano", en: "banana", img: "🍌" },
      { maya: "janal", es: "comida, alimento", en: "food", img: "🥬" },
      { maya: "ju'un", es: "papel", en: "paper", img: "📰" },
      { maya: "ja'", es: "agua", en: "water", img: "💧" },
      { maya: "che'", es: "árbol, madera", en: "tree, wood", img: "🪵" }
    ],
    hint: "Toca un residuo que cae en el patio escolar y luego pulsa su contenedor correspondiente: Orgánico, Inorgánico o Peligroso.",
    hintEn: "Tap a falling waste item in the schoolyard and then tap its matching bin: Organic, Inorganic, or Hazardous.",
    art: "./assets/escenarios/escuela.png",
    companion: {
      id: "guardiana-saber",
      name: "Nikté",
      roleEs: "Guardiana del Saber",
      roleEn: "Keeper of Knowledge",
      sprite: "./assets/aistudio/Chica_maya_pixel_art_con_bast_n_m_gico_15fe3158.png",
      tipsEs: [
        "Restos de fruta, hojas y comida siempre van en el contenedor verde de Orgánico.",
        "Pilas, aceites y medicinas caducadas son Peligrosos: llévalos siempre al contenedor rojo.",
        "Plásticos, vidrio, cartón y papel limpio van en el contenedor azul de Inorgánico."
      ],
      tipsEn: [
        "Fruit peels, leaves, and food scraps always belong in the green Organic bin.",
        "Batteries, motor oil, and expired medicine are Hazardous: place them in the red bin.",
        "Plastic, glass, cardboard, and paper belong in the blue Inorganic bin."
      ],
      victoryLineEs: "¡Mente maestra del reciclaje! Ahora nuestra escuela respira limpia y da ejemplo a toda la comunidad.",
      victoryLineEn: "Master of sorting! Now our school shines clean and sets an inspiring example.",
      retryLineEs: "¡Ánimo! Recuerda: verde para orgánico, azul para inorgánico y rojo para peligroso.",
      retryLineEn: "Keep going! Green for organic, blue for inorganic, and red for hazardous waste."
    },
    palette: {
      primary: "#0284c7",
      secondary: "#0d9488",
      accent: "#fbbf24",
      bgGradient: "from-blue-600 via-sky-500 to-amber-100"
    }
  },
  {
    id: "parque",
    name: "El Campo",
    nameEn: "The Sacred Field",
    icon: "🌳",
    minigame: "Siembra en el campo",
    minigameEn: "Plant the Field",
    type: "siembra",
    resIcon: "🌱",
    tagline: "Reforesta las parcelas dañadas y devuelve la vida a la tierra",
    taglineEn: "Reforest damaged plots and restore life to Mother Earth",
    vocab: [
      { maya: "che'", es: "árbol, madera", en: "tree, wood", img: "🌳" },
      { maya: "ya'ax che'", es: "ceiba (árbol sagrado)", en: "ceiba (sacred tree)", img: "🌳" },
      { maya: "lu'um", es: "tierra", en: "earth / soil", img: "🟫" },
      { maya: "iik'", es: "aire / viento", en: "air / wind", img: "💨" }
    ],
    hint: "Siembra en los cuadros de suelo fértil dentro del cercado cuando se ilumine una estrella ⭐. Completa las 3 misiones de siembra.",
    hintEn: "Plant inside the fenced fertile soil squares whenever a star ⭐ lights up. Complete all 3 planting missions.",
    art: "./assets/escenarios/parque.png",
    companion: {
      id: "venado-campo",
      name: "Kéej",
      roleEs: "Venado del Monte",
      roleEn: "Guardian Forest Deer",
      sprite: "./assets/aistudio/Venado_aventurero_con_capa_turquesa_09aa3dc1.png",
      tipsEs: [
        "Observa atentamente la parcela iluminada con la estrella antes de tocar para no fallar.",
        "No siembres fuera del suelo fértil o perderás una vida valiosa.",
        "Cada ceiba (ya'ax che') que siembras purifica el aire y protege la tierra (lu'um)."
      ],
      tipsEn: [
        "Look closely for the plot glowing with a star before tapping so you never miss.",
        "Avoid planting outside the fertile plot area or you will lose a heart.",
        "Every sacred ceiba (ya'ax che') you plant refreshes the air and heals the soil (lu'um)."
      ],
      victoryLineEs: "¡Brutal tu energía! Las nuevas ceibas (ya'ax che') ya echan raíces firmes para proteger Lu'um.",
      victoryLineEn: "What a green thumb! Your sacred ceibas (ya'ax che') are taking root to heal Lu'um.",
      retryLineEs: "¡Con calma, guardián! Espera a ver brillar la estrella en la tierra fértil antes de sembrar.",
      retryLineEn: "Steady, guardian! Wait for the star glow inside the fertile plot before planting."
    },
    palette: {
      primary: "#16a34a",
      secondary: "#84cc16",
      accent: "#f59e0b",
      bgGradient: "from-emerald-700 via-green-600 to-lime-500"
    }
  },
  {
    id: "gotas",
    name: "La Na' Ecoahorradora",
    nameEn: "The Eco-Saving Home",
    icon: "💧",
    minigame: "Cada gota cuenta",
    minigameEn: "Every Drop Counts",
    type: "gotas",
    resIcon: "🏠",
    tagline: "Inspecciona la casa en corte transversal y protege el agua con decisiones responsables",
    taglineEn: "Inspect the cutaway house and save water with smart daily decisions",
    vocab: [
      { maya: "ja'", es: "agua", en: "water", img: "💧" },
      { maya: "otoch", es: "casa / hogar", en: "house / home", img: "🏠" },
      { maya: "ch'a' ja'", es: "captar agua / lluvia", en: "collect rainwater", img: "🌧️" },
      { maya: "utsil", es: "bueno / bondad", en: "goodness", img: "✨" },
      { maya: "lu'um", es: "tierra / suelo", en: "earth / soil", img: "🟫" }
    ],
    hint: "Observa la vivienda en corte transversal e inspecciona las habitaciones (cocina, baño, patio, lavado y tuberías). Elige la mejor solución para ahorrar agua antes de que se agoten los 60 segundos.",
    hintEn: "Inspect every room in the cutaway house (kitchen, bathroom, yard, laundry, and pipes). Pick the best water-saving solution before the 60-second timer runs out.",
    art: "./assets/aistudio/Insignia_Pixel_de_Casa_Ecoahorradora_bcd27be2.png",
    companion: {
      id: "defensora-agua",
      name: "Itzel",
      roleEs: "Defensora del Ja'",
      roleEn: "Defender of Sacred Water",
      sprite: "./assets/aistudio/Guerrera_maya_pixel_art_sonriente_6fa68130.png",
      tipsEs: [
        "Revisa primero las habitaciones con fugas activas o llaves abiertas para detener el desperdicio.",
        "Reutilizar el agua de lluvia y cerrar la llave al enjabonarse siempre son las mejores opciones.",
        "Vigila el reloj superior: resuelve cada cuarto con calma pero sin distraerte."
      ],
      tipsEn: [
        "Check rooms with active leaks or running faucets first to stop water waste quickly.",
        "Capturing rainwater and turning off taps while scrubbing are always winning choices.",
        "Keep an eye on the top timer so you inspect every room with time to spare."
      ],
      victoryLineEs: "¡Misión hidráulica perfecta! Cada gota (ch'aaj) que salvaste hoy mantiene vivo el corazón del Mayab.",
      victoryLineEn: "Water-saving perfection! Every drop (ch'aaj) saved today keeps the heart of Mayab alive.",
      retryLineEs: "¡Cierra esas llaves! Revisa cada habitación con fugas y elige la opción que más ahorra ja'.",
      retryLineEn: "Stop those leaks! Inspect every room and choose the option that saves the most water."
    },
    palette: {
      primary: "#0284c7",
      secondary: "#0ea5e9",
      accent: "#38bdf8",
      bgGradient: "from-cyan-900 via-sky-950 to-blue-900"
    }
  },
  {
    id: "kaax",
    name: "El K'áax",
    nameEn: "The K'áax Jungle",
    icon: "🌴",
    minigame: "Rescata la fauna de México",
    minigameEn: "Rescue Mexican Wildlife",
    type: "rescate",
    resIcon: "🐆",
    tagline: "Explora la selva nocturna con tu linterna y salva a especies en peligro",
    taglineEn: "Explore the night jungle with your lantern and save endangered species",
    vocab: [
      { maya: "báalam", es: "jaguar", en: "jaguar", img: "🐆" },
      { maya: "áak", es: "tortuga", en: "turtle", img: "🐢" },
      { maya: "kuuts", es: "pavo de monte", en: "ocellated turkey", img: "🦃" },
      { maya: "k'áax", es: "monte / selva", en: "jungle / forest", img: "🌴" }
    ],
    hint: "La selva está oscura. Mueve el haz de tu linterna (flechas, WASD o arrastra) para iluminar a los animales protegidos y rescatarlos antes de que se agote el tiempo.",
    hintEn: "The jungle is dark. Aim your lantern beam (arrow keys, WASD, or drag) to illuminate endangered animals and rescue them before time runs out.",
    art: "./assets/escenarios/kaax.png",
    companion: {
      id: "jaguar-kaax",
      name: "Báalam",
      roleEs: "Jaguar Nocturno del K'áax",
      roleEn: "Night Jaguar of K'áax",
      sprite: "./assets/aistudio/Jaguar_aventurero_en_pixel_art_35fd8024.png",
      tipsEs: [
        "Barre la pantalla en zigzag con tu linterna para cubrir cada rincón oscuro de la selva.",
        "En celular, desliza suavemente el dedo sobre el mapa nocturno para guiar la luz sin soltar.",
        "Al iluminar un animal protegido, tócalo o mantén la luz firme sobre él para ponerlo a salvo."
      ],
      tipsEn: [
        "Sweep your lantern in a smooth zigzag pattern to scan every dark corner of the jungle.",
        "On mobile, drag your finger steadily across the night scene to aim the beam.",
        "As soon as you spot a protected animal, tap or hold the beam steady to rescue it."
      ],
      victoryLineEs: "¡Imparable en la selva nocturna! Toda la fauna del K'áax ruge y vuela a salvo bajo tus antorchas.",
      victoryLineEn: "Unstoppable in the night jungle! Every creature of K'áax is safe beneath your torches.",
      retryLineEs: "¡El K'áax es profundo! Sigue las huellas en la oscuridad y enciende todas las antorchas a tiempo.",
      retryLineEn: "The K'áax runs deep! Track the glowing footprints in the dark and light every torch in time."
    },
    palette: {
      primary: "#065f46",
      secondary: "#047857",
      accent: "#10b981",
      bgGradient: "from-emerald-950 via-slate-900 to-green-950"
    }
  },
  {
    id: "memoria",
    name: "Memoria Maya",
    nameEn: "Mayan Memory",
    icon: "🧠",
    minigame: "Pares de palabras",
    minigameEn: "Word Pairs",
    type: "memory",
    resIcon: "🃏",
    tagline: "Descubre pares de glifos emparejando maya y español",
    taglineEn: "Uncover carved glyph pairs by matching Maya words with their meanings",
    vocab: [
      { maya: "ja'", es: "agua", en: "water", img: "💧" },
      { maya: "che'", es: "árbol, madera", en: "tree, wood", img: "🌳" },
      { maya: "k'iin", es: "sol, día", en: "sun, day", img: "☀️" },
      { maya: "janal", es: "comida", en: "food", img: "🍽️" },
      { maya: "kéej", es: "venado", en: "deer", img: "🦌" },
      { maya: "miis", es: "gato", en: "cat", img: "🐱" },
      { maya: "kaan", es: "serpiente", en: "snake", img: "🐍" },
      { maya: "nikte'", es: "flor", en: "flower", img: "🌸" },
      { maya: "peek'", es: "perro", en: "dog", img: "🐶" },
      { maya: "t'uut'", es: "loro", en: "parrot", img: "🦜" },
      { maya: "chéel", es: "arcoíris", en: "rainbow", img: "🌈" },
      { maya: "otoch", es: "casa", en: "house", img: "🏠" },
      { maya: "kay", es: "pez", en: "fish", img: "🐟" },
      { maya: "k'áak'", es: "fuego", en: "fire", img: "🔥" }
    ],
    hint: "Voltea dos tarjetas de madera tallada por turno y empareja cada palabra maya con su traducción en español.",
    hintEn: "Flip two carved wooden tiles per turn and match each Maya word with its meaning.",
    art: "./assets/escenarios/memoria.png",
    companion: {
      id: "sabia-glifos",
      name: "Xunáan",
      roleEs: "Sabia de los Glifos",
      roleEn: "Elder of Sacred Glyphs",
      sprite: "./assets/aistudio/Anciana_sabia_azteca_pixel_art_0eccf114.png",
      tipsEs: [
        "Comienza volteando tarjetas de las esquinas para memorizar rápido su ubicación.",
        "Fíjate en los íconos y en los apóstrofes (') del maaya t'aan para recordar cada par.",
        "Tómate un segundo para visualizar dónde estaba el significado antes de abrir la segunda carta."
      ],
      tipsEn: [
        "Start by flipping corner tiles to build a clear mental map of the board.",
        "Notice the icons and glottal apostrophes (') in Maya spelling to match pairs faster.",
        "Pause for a moment to recall where the matching word appeared before your second flip."
      ],
      victoryLineEs: "¡Tu mente brilla como el jade! Has despertado los antiguos glifos del maaya t'aan con maestría.",
      victoryLineEn: "Your memory shines like carved jade! You awakened the ancient glyphs of maaya t'aan.",
      retryLineEs: "¡Respira hondo! Recuerda la posición de los íconos y vuelve a unir los pares sagrados.",
      retryLineEn: "Take a breath! Remember where each icon sits and match the sacred glyph pairs."
    },
    palette: {
      primary: "#6d28d9",
      secondary: "#8b5cf6",
      accent: "#fbbf24",
      bgGradient: "from-purple-950 via-indigo-900 to-violet-800"
    }
  },
  {
    id: "construye",
    name: "Construye la Palabra",
    nameEn: "Build the Word",
    icon: "🔤",
    minigame: "Ordena las letras",
    minigameEn: "Arrange the Letters",
    type: "spell",
    resIcon: "✏️",
    tagline: "Forma palabras en maaya t'aan ordenando sus glifos y glotalizaciones",
    taglineEn: "Spell maaya t'aan words by ordering every letter and glottal mark",
    vocab: [
      { maya: "che'", es: "árbol", en: "tree", img: "🌳" },
      { maya: "ja'", es: "agua", en: "water", img: "💧" },
      { maya: "kéej", es: "venado", en: "deer", img: "🦌" },
      { maya: "miis", es: "gato", en: "cat", img: "🐱" },
      { maya: "kaan", es: "serpiente", en: "snake", img: "🐍" },
      { maya: "báalam", es: "jaguar", en: "jaguar", img: "🐆" },
      { maya: "kay", es: "pez", en: "fish", img: "🐟" },
      { maya: "kuuts", es: "pavo de monte", en: "turkey", img: "🦃" },
      { maya: "áak", es: "tortuga", en: "turtle", img: "🐢" },
      { maya: "peek'", es: "perro", en: "dog", img: "🐶" },
      { maya: "t'uut'", es: "loro", en: "parrot", img: "🦜" },
      { maya: "otoch", es: "casa", en: "house", img: "🏠" },
      { maya: "nikte'", es: "flor", en: "flower", img: "🌸" },
      { maya: "chéel", es: "arcoíris", en: "rainbow", img: "🌈" },
      { maya: "ixi'im", es: "maíz", en: "corn", img: "🌽" },
      { maya: "ja'as", es: "plátano", en: "banana", img: "🍌" },
      { maya: "kaab", es: "miel", en: "honey", img: "🍯" },
      { maya: "k'úum", es: "calabaza", en: "squash", img: "🎃" },
      { maya: "kuum", es: "olla de barro", en: "clay pot", img: "🏺" },
      { maya: "iik", es: "chile", en: "chili", img: "🌶️" },
      { maya: "síinik", es: "hormiga", en: "ant", img: "🐜" },
      { maya: "k'iin", es: "sol", en: "sun", img: "☀️" },
      { maya: "k'áak'", es: "fuego", en: "fire", img: "🔥" }
    ],
    hint: "Toca las letras en el orden exacto para construir la palabra maya que corresponde a la ilustración.",
    hintEn: "Tap the letter tiles in the exact order to spell the Maya word shown in the picture.",
    art: "./assets/escenarios/construye.png",
    companion: {
      id: "maestra-palabras",
      name: "Aloom",
      roleEs: "Guacamaya de la Palabra",
      roleEn: "Macaw Word Weaver",
      sprite: "./assets/aistudio/Ni_a_Guacamaya_de_Colores_Vibrantes_3b5b2a05.png",
      tipsEs: [
        "Pon mucha atención al apóstrofe (') y a las vocales con tilde: cambian el significado en maya.",
        "Si te equivocas de ficha, tócala arriba para devolverla antes de validar la palabra.",
        "Pronuncia cada sílaba en voz alta mientras armas la palabra para recordarla mejor."
      ],
      tipsEn: [
        "Watch closely for the apostrophe (') and accented vowels—they are key to Maya spelling.",
        "If you tap a wrong tile, tap it in the answer slot to remove it and try another letter.",
        "Sound out each syllable aloud as you place the tiles to lock the word into memory."
      ],
      victoryLineEs: "¡Qué nivel, guardián! Ya dominas cada letra, tilde y apóstrofe como un verdadero poeta maya.",
      victoryLineEn: "Next-level skill! You mastered every letter, accent, and apostrophe like a true Mayan scribe.",
      retryLineEs: "¡No te rindas! Fíjate bien en los apóstrofes (') y las pistas para armar cada palabra.",
      retryLineEn: "Don't give up! Watch those apostrophes (') and clues to spell each word."
    },
    palette: {
      primary: "#b45309",
      secondary: "#d97706",
      accent: "#fde047",
      bgGradient: "from-amber-900 via-orange-800 to-yellow-600"
    }
  },
  {
    id: "mercado",
    name: "El Mercado Maya",
    nameEn: "The Mayan Market",
    icon: "🧺",
    minigame: "Encuentra lo que piden",
    minigameEn: "Fill the Market Orders",
    type: "market",
    resIcon: "🧺",
    tagline: "Atiende los pedidos de los marchantes en el bullicioso mercado tradicional",
    taglineEn: "Serve villagers in the lively traditional Mayan market",
    vocab: [
      { maya: "ja'as", es: "plátano", en: "banana", img: "🍌" },
      { maya: "ixi'im", es: "maíz", en: "corn", img: "🌽" },
      { maya: "k'úum", es: "calabaza", en: "squash", img: "🎃" },
      { maya: "iik", es: "chile", en: "chili", img: "🌶️" },
      { maya: "kaab", es: "miel", en: "honey", img: "🍯" },
      { maya: "kay", es: "pescado", en: "fish", img: "🐟" },
      { maya: "kuum", es: "olla de barro", en: "clay pot", img: "🏺" },
      { maya: "nikte'", es: "flor", en: "flower", img: "🌸" }
    ],
    hint: "Lee atentamente la petición en maaya t'aan del cliente y selecciona el producto correcto en el puesto del mercado.",
    hintEn: "Read the customer's request in maaya t'aan carefully and select the matching item on the market stall.",
    art: "./assets/escenarios/mercado.png",
    companion: {
      id: "pregonero-mercado",
      name: "Ma'ax",
      roleEs: "Pregonero del Mercado",
      roleEn: "Market Scout Monkey",
      sprite: "./assets/aistudio/Mono_aventurero_en_arte_pixelado_41019a77.png",
      tipsEs: [
        "Busca la palabra clave en negritas dentro del pedido del marchante: ¡ese es el producto!",
        "No confundas k'úum (calabaza) con kuum (olla de barro): el apóstrofe los distingue.",
        "Memoriza ixi'im (maíz) y kaab (miel), pues suelen aparecer en pedidos seguidos."
      ],
      tipsEn: [
        "Spot the highlighted Maya noun inside the villager's request—that tells you what to pick.",
        "Do not confuse k'úum (squash) with kuum (clay pot): the apostrophe tells them apart.",
        "Keep ixi'im (corn) and kaab (honey) handy—villagers love ordering them!"
      ],
      victoryLineEs: "¡El mejor marchante de la aldea! Todo el mercado celebra tu rapidez y tu dominio del maaya t'aan.",
      victoryLineEn: "Best trader in the village! The whole market cheers for your speed and Maya fluency.",
      retryLineEs: "¡Afila la vista! Lee la palabra resaltada en maya antes de entregar el producto.",
      retryLineEn: "Sharpen your eyes! Check the highlighted Maya word before handing over the item."
    },
    palette: {
      primary: "#c2410c",
      secondary: "#ea580c",
      accent: "#facc15",
      bgGradient: "from-orange-950 via-amber-900 to-orange-700"
    }
  },
  {
    id: "templo",
    name: "El Templo de las Palabras",
    nameEn: "Temple of Words",
    icon: "🗿",
    minigame: "Pruebas finales",
    minigameEn: "Final Temple Trials",
    type: "temple",
    resIcon: "⛩️",
    tagline: "Desbloquea las 4 puertas ancestrales demostrando tu sabiduría",
    taglineEn: "Unlock the 4 ancestral doors by proving your mastery of maaya t'aan",
    vocab: [],
    hint: "Afronta las 4 puertas sagradas del templo: Significado, Glifos, Imágenes y la Gran Prueba Final.",
    hintEn: "Complete the 4 sacred temple doors: Meaning, Glyphs, Pictures, and the Grand Final Trial.",
    art: "./assets/escenarios/templo.png",
    companion: {
      id: "explorador-templo",
      name: "Yumil",
      roleEs: "Explorador Ancestral",
      roleEn: "Ancestral Temple Explorer",
      sprite: "./assets/aistudio/Explorador_de_la_selva_y_guacamayo_f8214cfd.png",
      tipsEs: [
        "Lee con calma cada pregunta de la puerta sagrada antes de pulsar una respuesta.",
        "Usa las pistas visuales de las puertas de Imágenes y Glifos para recordar lo aprendido.",
        "Si necesitas repasar una pregunta, pulsa el botón Repetir audio para escucharla otra vez."
      ],
      tipsEn: [
        "Read each sacred door challenge carefully before choosing your answer.",
        "Use the visual clues in the Picture and Glyph doors to connect words you already learned.",
        "Use the Repeat audio button whenever you want to hear the clue one more time."
      ],
      victoryLineEs: "¡Las cuatro puertas sagradas se inclinaron ante ti! Eres un verdadero Guardián del Mayab.",
      victoryLineEn: "All four sacred doors bowed before your wisdom! You are a true Guardian of Mayab.",
      retryLineEs: "¡La sabiduría se forja paso a paso! Repasa las palabras aprendidas e inténtalo de nuevo.",
      retryLineEn: "Wisdom grows step by step! Review the words you learned and challenge the doors again."
    },
    palette: {
      primary: "#78350f",
      secondary: "#92400e",
      accent: "#fbbf24",
      bgGradient: "from-stone-900 via-amber-950 to-stone-900"
    }
  }
];

export interface WasteItem {
  icon: string;
  name: string;
  mayaName: string;
  binKey: 'org' | 'ino' | 'pel';
  word?: VocabWord;
}

export const CL_BINS: Record<string, { name: string; color: string; icon: string; border: string; desc: string }> = {
  org: {
    name: "Orgánico",
    color: "bg-emerald-600 hover:bg-emerald-500",
    border: "border-emerald-400",
    icon: "🍂",
    desc: "Restos de comida, cáscaras, frutas, hojas y poda. Son biodegradables y sirven para abono."
  },
  ino: {
    name: "Inorgánico",
    color: "bg-blue-600 hover:bg-blue-500",
    border: "border-blue-400",
    icon: "♻️",
    desc: "Plásticos, papel, cartón, latas, vidrio y desechos no biodegradables de origen industrial."
  },
  pel: {
    name: "Peligroso",
    color: "bg-red-600 hover:bg-red-500",
    border: "border-red-400",
    icon: "☣️",
    desc: "Pilas usadas, aceite de motor, medicamentos caducados y aerosoles. Contaminan el suelo y el agua."
  }
};

export const CL_POOL: WasteItem[] = [
  { icon: "🍌", name: "Cáscara de plátano", mayaName: "Ja'as", binKey: "org", word: { maya: "ja'as", es: "plátano", img: "🍌" } },
  { icon: "🥬", name: "Restos de comida", mayaName: "Janal", binKey: "org", word: { maya: "janal", es: "comida, alimento", img: "🥬" } },
  { icon: "🍂", name: "Hojas secas del patio", mayaName: "Le'", binKey: "org", word: { maya: "le'", es: "hoja", img: "🍂" } },
  { icon: "🧴", name: "Botella de plástico", mayaName: "Lúuch ja'", binKey: "ino", word: { maya: "ja'", es: "agua", img: "💧" } },
  { icon: "📰", name: "Periódico seco", mayaName: "Ju'un", binKey: "ino", word: { maya: "ju'un", es: "papel", img: "📰" } },
  { icon: "🥫", name: "Lata de aluminio", mayaName: "Ta'an k'ab", binKey: "ino", word: { maya: "k'uxu'", es: "metal, lata", img: "🥫" } },
  { icon: "🫙", name: "Frasco de vidrio", mayaName: "Sasik", binKey: "ino", word: { maya: "lemba'", es: "vidrio transparente", img: "🫙" } },
  { icon: "📦", name: "Caja de cartón limpia", mayaName: "Che'", binKey: "ino", word: { maya: "che'", es: "árbol, madera", img: "🪵" } },
  { icon: "🚬", name: "Colilla de cigarro", mayaName: "K'uuts", binKey: "ino", word: { maya: "k'uuts", es: "tabaco / cigarro", img: "🚬" } },
  { icon: "🧻", name: "Papel sanitario usado", mayaName: "P'oox ju'un", binKey: "ino", word: { maya: "ju'un", es: "papel", img: "🧻" } },
  { icon: "🍼", name: "Pañal desechable", mayaName: "Nok' ta'", binKey: "ino", word: { maya: "nok'", es: "ropa, pañal", img: "🍼" } },
  { icon: "🛍️", name: "Bolsa de unicel grasosa", mayaName: "Soots'il", binKey: "ino", word: { maya: "k'as", es: "sucio, desecho", img: "🛍️" } },
  { icon: "🔋", name: "Pila alcalina gastada", mayaName: "K'áak' k'ub", binKey: "pel", word: { maya: "k'áak'", es: "fuego, energía", img: "🔋" } },
  { icon: "🛢️", name: "Aceite de motor usado", mayaName: "K'i'ik' lu'um", binKey: "pel", word: { maya: "k'i'ik'", es: "líquido espeso, aceite", img: "🛢️" } },
  { icon: "💊", name: "Medicamento caducado", mayaName: "Ts'aak", binKey: "pel", word: { maya: "ts'aak", es: "medicina", img: "💊" } }
];

export interface FaunaSpecies {
  emoji: string;
  name: string;
  info: string;
  word?: VocabWord;
}

export const JG_ANIMALS: FaunaSpecies[] = [
  {
    emoji: "🐆",
    name: "Jaguar",
    info: "El felino más grande de América. La deforestación reduce su territorio.",
    word: { maya: "báalam", es: "jaguar", img: "🐆" }
  },
  {
    emoji: "🦜",
    name: "Guacamaya roja",
    info: "Habita en las selvas del sureste mexicano. El tráfico ilegal amenaza su población."
  },
  {
    emoji: "🐢",
    name: "Tortuga marina",
    info: "Anida en playas mexicanas; los plásticos y la iluminación artificial desorientan a las crías.",
    word: { maya: "áak", es: "tortuga", img: "🐢" }
  },
  {
    emoji: "🦃",
    name: "Pavo ocelado",
    info: "Endémico de la Península de Yucatán y Centroamérica. Su hábitat selvático se fragmenta.",
    word: { maya: "kuuts", es: "pavo de monte", img: "🦃" }
  },
  {
    emoji: "🐋",
    name: "Manatí antillano",
    info: "Habita en lagunas y estuarios mayas. Las redes de pesca y embarcaciones a motor lo lastiman."
  },
  {
    emoji: "🐬",
    name: "Vaquita marina",
    info: "El cetáceo más amenazado del planeta, exclusivo del Alto Golfo de California."
  },
  {
    emoji: "🐒",
    name: "Mono araña",
    info: "Ágil acróbata de las copas de los árboles, amenazado por incendios y pérdida de selva."
  },
  {
    emoji: "🦅",
    name: "Águila harpía",
    info: "La rapaz más poderosa de las selvas altas, requiere bosques maduros y protegidos."
  },
  {
    emoji: "🐗",
    name: "Tapir centroamericano",
    info: "El mamífero terrestre más corpulento del sureste, dispersor vital de semillas en la selva."
  },
  {
    emoji: "🦌",
    name: "Venado cola blanca",
    info: "Mamífero sagrado de la selva maya (kéej), símbolo de nobleza y agilidad.",
    word: { maya: "kéej", es: "venado", img: "🦌" }
  },
  {
    emoji: "🦉",
    name: "Tecolote maya",
    info: "Ave nocturna guardiana del monte (tunkuruchu'), vigía de los misterios de la selva.",
    word: { maya: "tunkuruchu'", es: "búho / tecolote", img: "🦉" }
  }
];

