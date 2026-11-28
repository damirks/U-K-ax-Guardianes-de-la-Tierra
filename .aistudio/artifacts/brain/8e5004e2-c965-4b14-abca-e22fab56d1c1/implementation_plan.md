# U K'áax: Narrador Bilingüe, 9 Guías Animados y Controles Globales de Audio e Inicio

Esta actualización incorpora un narrador bilingüe (Español e Inglés) con botón para repetir instrucciones, nueve personajes pixel-art animados caminando con recomendaciones específicas en cada minijuego, un regulador continuo de volumen para *Ecos del Mayab* y un botón visible para regresar a la pantalla inicial desde el mapa y durante las partidas, manteniendo intactas todas las mecánicas, configuraciones guardadas, música en bucle desde el inicio y compatibilidad total con GitHub Pages.

## Decisiones Confirmadas y Criterios Clave

> [!IMPORTANT]
> Todas las decisiones principales fueron confirmadas contigo. El sistema preservará al 100% el progreso guardado, la música continua desde la pantalla inicial y la arquitectura estática para GitHub Pages.

- **Narración y Textos Bilingües (Confirmado)**: Selector de idioma **Español / Inglés (`ES` · `EN`)** que adapta tanto la voz del narrador como los textos de guía, instrucciones de misión, consejos de cada minijuego, preguntas de recuperación y pantalla de resultados.
- **Motor de Voz Compatible con GitHub Pages (Confirmado)**: Uso de la API nativa del navegador (**Web Speech API**) con selección inteligente de voces `es-MX`/`es-ES` y `en-US`/`en-GB`, sin servidores externos ni claves API, garantizando funcionamiento gratuito directo en GitHub Pages.
- **Presencia Viva de los 9 Personajes (Confirmado)**: Cada uno de los 9 minijuegos tendrá su propio compañero chibi pixel-art en **la tarjeta de introducción del santuario** y **caminando de un lado a otro dentro de un carril inferior/lateral seguro dentro de cada minijuego**, entregando consejos prácticos sin tapar botones ni el área de juego.
- **Ubicación de Volumen e Inicio (Confirmado)**: El **regulador de volumen de música** y el botón **"Volver al inicio"** estarán disponibles en la **barra superior del mapa principal** y en la **barra superior (HUD) de cada minijuego** (además de sincronizarse con el control de audio de la pantalla inicial).
- **Atenuación Inteligente de Música (*Audio Ducking*)**: Mientras el personaje lee una instrucción en voz alta, la música *Ecos del Mayab* reducirá suavemente su volumen de forma temporal y regresará al nivel elegido por el jugador al finalizar la locución, evitando que la música tape la voz.

---

## 1. Visión General y Concepto

- **Qué hace**: Convierte a cada santuario en una experiencia guiada e inclusiva donde un personaje temático acompaña al jugador, camina con dinamismo de un extremo a otro, ofrece recomendaciones útiles para superar el reto y lee en voz alta (en Español o Inglés) cualquier instrucción o consejo con la posibilidad de repetir el audio en cualquier momento.
- **Público objetivo**: Estudiantes, familias y docentes que juegan tanto en computadora como en teléfono móvil desde la web pública, incluidos aprendices bilingües o jugadores que prefieren apoyo auditivo.
- **Valor principal**: Mejora drástica de la accesibilidad y comprensión de las reglas en los 9 minijuegos sin saturar la pantalla ni romper el ritmo arcade ni la estética maya retro.

---

## 2. Experiencia de Usuario y Diseño Visual

### Flujos Clave de Interacción

1. **Pantalla Inicial (`TITLE`)**:
   - La pista *Ecos del Mayab* arranca y se repite en bucle infinito tal como funciona actualmente.
   - El selector rápido de idioma (`ES / EN`) y el botón de audio mantienen sincronizadas las preferencias en `localStorage` antes de entrar al mapa.
2. **Mapa de Santuarios (`MAP_SELECT`)**:
   - La barra superior conserva el progreso de santuarios y añade de forma compacta en una sola línea:
     - Botón **"Inicio"** para volver a la portada sin borrar progreso ni cortar la música.
     - Selector de idioma **`ES` / `EN`** para cambiar la voz y textos de guía.
     - **Control de volumen musical** (ícono de silencio/audio + deslizador suave `0–100%`) integrado en popover o barra compacta en móvil y visible directo en escritorio.
     - Botón de **Escuchar / Repetir voz** en la tarjeta del Guía Ancestral para oír el consejo actual en el idioma activo.
3. **Modal de Introducción de Nivel**:
   - Muestra al **personaje compañero asignado a ese santuario** animado junto a la misión y una sección destacada de **"Recomendaciones del Guardián"** (2–3 consejos accionables para ese minijuego).
   - Al abrir la intro (si el audio no está silenciado), el narrador puede iniciar la lectura de la misión y recomendaciones, con un botón prominente **"🔊 Repetir instrucción"** para volver a escucharlo cuantas veces se desee y un botón para pausar/detener la voz.
4. **Dentro de Cada Minijuego (`PLAYING`)**:
   - **Barra Superior (HUD)**: Incluye **"Inicio"** (vuelve a portada), **"Escenarios"** (vuelve al mapa), selector **`ES / EN`**, botón **"🔊 Repetir"** (relee instrucción y recomendación del nivel), silenciador y deslizador de volumen musical.
   - **Franja Viva del Personaje Caminando**: Debajo del tablero o área interactiva (dentro del flujo vertical normal para que jamás tape piezas, tarjetas ni controles táctiles), un carril dedicado muestra al personaje pixel-art **caminando de izquierda a derecha y de derecha a izquierda** en patrulla continua:
     - Al llegar a un extremo, el sprite gira horizontalmente (`scaleX(-1)`) para mirar hacia su nueva dirección.
     - Combina traslación fluida por GPU (`transform: translateX`) con un paso rítmico vertical e inclinación suave al caminar, más sombra elíptica bajo los pies para dar sensación real de peso y contacto con el suelo.
     - Al lado o encima del carril aparece el globo de diálogo compacto con la **recomendación actual del minijuego** (rotando entre consejos útiles o cambiando al pulsar al personaje) y su botón táctil **"🔊 Escuchar / Repetir"** para que el personaje lea el consejo en Español o Inglés.
5. **Quiz MayaTets, Modal de Vocabulario y Resultados**:
   - Mantienen el acceso a escuchar/repetir la lectura de preguntas, palabras en *maaya t'aan* y mensajes finales en el idioma seleccionado.

### Identidad Visual, Tipografía y Reglas de Diseño 2D

- **Dirección Estética**: Aventura retro pixel-art mesoamericana sobre selva nocturna profunda (`#020906`–`#091f16`) con acentos cálidos en ámbar dorado (`#fbbf24`), esmeralda jade (`#10b981`) y piedra tallada, manteniendo estrictamente la proporción 60-30-10 y contraste mínimo WCAG AA (4.5:1).
- **Jerarquía Tipográfica**: Conserva `Press Start 2P` para encabezados y contadores numéricos (`tabular-nums`), `Baloo 2` para títulos amigables y globos de diálogo, y `Outfit` para instrucciones legibles en Español e Inglés.
- **Disciplina de HUD y Controles**:
  - Controles en barras superiores de una sola línea (`whitespace-nowrap`), áreas táctiles mínimas de `40px` (`44px` en móvil), y sin etiquetas decorativas tipo cápsula en metadatos estáticos.
  - Animaciones ejecutadas exclusivamente sobre propiedades aceleradas por compositor (`transform` y `opacity`), respetando `@media (prefers-reduced-motion: reduce)` cuando el usuario prefiera movimiento reducido.
  - Verificación de transparencia: los 9 sprites recién subidos poseen canal alfa limpio, por lo que se renderizan recortados sobre el terreno sin recuadros blancos.

### Asignación de los 9 Personajes por Minijuego

1. **Cheém (Río Sagrado)** → Guerrero maya con plumas verdes (*Guerrero del Río*).
2. **La Escuela (Clasifica la basura)** → Chica maya con bastón mágico (*Guardiana del Saber*).
3. **El Campo (Siembra en el campo)** → Venado aventurero con capa turquesa (*Kéej del Monte*).
4. **La Na' Ecoahorradora (Cada gota cuenta)** → Guerrera maya sonriente (*Defensora del Ja'*).
5. **El K'áax (Rescata la fauna)** → Jaguar aventurero (*Báalam Nocturno*).
6. **Memoria Maya** → Anciana sabia con báculo azul (*Sabia de los Glifos*).
7. **Construye la Palabra** → Niña guacamaya vibrante (*Maestra del Maaya T'aan*).
8. **El Mercado Maya** → Mono aventurero (*Pregonero del Mercado*).
9. **El Templo de las Palabras** → Explorador de la selva y guacamayo (*Explorador Ancestral*).

---

## 3. Decisiones Clave de Producto y Compromisos

- **Motor de Voz del Navegador (Web Speech API) frente a Audio Generado en Servidor**:
  - *Enfoque elegido*: Síntesis de voz local en el navegador (`window.speechSynthesis`) con preferencia automática por voces naturales en `es-MX`/`es-ES` y `en-US`/`en-GB`, acompañada de respaldo visual si un dispositivo no cuenta con voces instaladas.
  - *Por qué*: Funciona gratis, sin latencia de red, sin exponer claves privadas y es 100% compatible con el alojamiento estático en GitHub Pages.
  - *Alternativa descartada*: Llamadas a TTS en la nube, que requieren backend activo y credenciales que no existen en GitHub Pages.

- **Carril Dedicado para el Personaje Caminante frente a Overlay Flotante**:
  - *Enfoque elegido*: Un componente dedicado de compañero en el flujo visual (por debajo del tablero o en un zócalo reservado del escenario) mientras camina de lado a lado, en lugar de superponerse flotando encima de botones o tarjetas.
  - *Por qué*: Respeta la regla de HUD no intrusivo en juegos 2D: los personajes se sienten vivos recorriendo su suelo propio sin bloquear jamás toques en el río, botes de reciclaje, cartas o mercado.

- **Control Unificado de Volumen y Silencio**:
  - *Enfoque elegido*: Separar el control de volumen continuo de la pista *Ecos del Mayab* (`0.0` a `1.0`, guardado en `localStorage`) del interruptor global de silencio (`isMuted`) y coordinar el *ducking* automático cuando habla el narrador.
  - *Por qué*: Permite al jugador bajar la música de fondo para escuchar con total claridad la voz en Español o Inglés, sin perder el bucle continuo ni romper el silencio rápido con un clic.

---

## 4. Arquitectura Técnica y Estrategia de Datos

### Diagrama de Arquitectura y Flujo de Estado

```text
┌──────────────────────────────────────────────────────────────────────┐
│                   Estado Global y Persistencia Local                 │
│  · Perfil, Logros y Progreso (intactos)                              │
│  · Idioma del Narrador ('es' | 'en')                                 │
│  · Volumen de Música (0.0 – 1.0) + Estado Silencio                   │
└───────────────┬──────────────────────────────────┬───────────────────┘
                │                                  │
                ▼                                  ▼
┌───────────────────────────────┐  ┌───────────────────────────────────┐
│      Servicios de Audio       │  │     Servicio de Voz Bilingüe      │
│ · Música: Ecos del Mayab      │  │ · Web Speech API (ES / EN)        │
│   en bucle continuo + ducking │  │ · Cola segura, cancelar y repetir │
│ · FX Web Audio (piedra/éxito) │  │ · Notifica estado speaking a UI   │
└───────────────┬───────────────┘  └───────────────┬───────────────────┘
                │                                  │
                └──────────────┬───────────────────┘
                               ▼
┌──────────────────────────────────────────────────────────────────────┐
│                        Vistas y Componentes                          │
│                                                                      │
│  ┌──────────────┐   ┌─────────────────────────────────────────────┐  │
│  │   Portada    │──▶│ Mapa de Santuarios                          │  │
│  │ (Inicio +    │   │ · Barra superior: Inicio · ES/EN · Volumen  │  │
│  │  Música)     │◀──│ · Guía Ancestral con botón Escuchar/Repetir │  │
│  └──────────────┘   └──────────────────────┬──────────────────────┘  │
│                                            ▼                         │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │ Modal Intro del Santuario                                      │  │
│  │ · Personaje asignado + Misión + Lista de Recomendaciones       │  │
│  │ · Botón Repetir Instrucción (ES / EN)                          │  │
│  └─────────────────────────────────────────┬──────────────────────┘  │
│                                            ▼                         │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │ Pantalla de Juego Activo                                       │  │
│  │ ┌────────────────────────────────────────────────────────────┐ │  │
│  │ │ Barra Superior (HUD): Inicio · Escenarios · ES/EN ·        │ │  │
│  │ │                       Repetir Audio · Volumen · Silenciar  │ │  │
│  │ └────────────────────────────────────────────────────────────┘ │  │
│  │ ┌────────────────────────────────────────────────────────────┐ │  │
│  │ │ Área de Minijuego (9 juegos originales sin regresiones)    │ │  │
│  │ └────────────────────────────────────────────────────────────┘ │  │
│  │ ┌────────────────────────────────────────────────────────────┐ │  │
│  │ │ Escenario del Personaje Caminante                          │ │  │
│  │ │ ◀── 🚶 Sprite chibi patrullando ida/vuelta con giro ──▶    │ │  │
│  │ │ Globo de recomendación (ES/EN) + Botón Repetir / Siguiente │ │  │
│  │ └────────────────────────────────────────────────────────────┘ │  │
│  └────────────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────────┘
```

### Modelo de Datos y Estado

- **Configuración Bilingüe por Nivel**: Cada uno de los 9 santuarios ampliará su metadata con:
  - Identidad del personaje compañero (ruta relativa `./assets/aistudio/...`, nombre, título en Español e Inglés).
  - Textos en Español e Inglés para misión, instrucciones detalladas y un arreglo de 3 recomendaciones prácticas específicas para ganar ese minijuego.
- **Estado Global de Preferencias**:
  - `language`: `'es' | 'en'` guardado en `localStorage`, compartido entre HUD, intro, guía caminante, modales y servicio de voz.
  - `musicVolume`: valor numérico de `0` a `1` guardado en `localStorage`, aplicado directamente al reproductor HTML5 de *Ecos del Mayab* (y escalado temporalmente durante una narración activa).
  - `voiceMuted` / `isSpeaking`: controla la lectura automática al abrir una pantalla/intro y permite silenciar solo la locución o repetirla bajo demanda sin afectar la música ni los efectos.

### Mapeo de Componentes Interactivos

- **Control de Volumen de Música**: Slider accesible (`min="0" max="1" step="0.05"`) con etiqueta de porcentaje visible y botón de silencio inmediato; responde al instante tanto en escritorio como en gestos táctiles móviles y actualiza la instancia única del tema musical.
- **Botón "Volver al Inicio"**: Ejecuta una transición limpia de retorno a la portada desde cualquier punto del mapa o minijuego activo, cancelando cualquier lectura de voz en curso para no dejar audio huérfano, mientras conserva intacta la música de fondo y el progreso guardado.
- **Botón "Repetir Audio / Instrucciones"**: Disponible en el HUD superior de cada minijuego, en la intro del nivel, en el guía del mapa y en el globo del compañero caminante; cancela la frase anterior y vuelve a pronunciar la instrucción y recomendación activa en el idioma actual (`es` o `en`).
- **Compañero Caminante Animado**: Bucle visual independiente que alterna desplazamiento horizontal continuo (`left -> right -> flip -> left`) con rebote de caminata y cambio de expresión al hablar; al tocar al personaje o el botón de siguiente consejo, avanza a la siguiente recomendación y la lee en voz alta en el idioma elegido.
- **Compatibilidad GitHub Pages**: Todas las nuevas referencias a los 9 sprites usarán exclusivamente rutas relativas `./assets/aistudio/...` y se verificará compilación completa y chequeo de tipos antes de finalizar.
