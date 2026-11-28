# 🌿 U K'áax: Guardianes de la Tierra

Videojuego educativo retro adaptado para **PC y dispositivos móviles**, enfocado en la preservación de la naturaleza y el aprendizaje del idioma maya (*maaya t'aan*) a través de **9 minijuegos interactivos**, el desafío **MayaTets**, narrador bilingüe (**Español / Inglés**), personajes acompañantes animados y la banda sonora *Ecos del Mayab*.

---

## 📥 Paso 1: Descargar el ZIP y abrirlo en Visual Studio Code

1. En **Google AI Studio**, abre el menú de descarga/exportación y descarga el proyecto en formato **`.zip`**.
2. Descomprime el archivo `.zip` en una carpeta de tu computadora (por ejemplo `Documentos/u-kaax`).
3. Abre **Visual Studio Code**.
4. Ve a **Archivo (File) > Abrir Carpeta... (Open Folder...)** y selecciona la carpeta descomprimida (donde está `package.json`).

---

## 💻 Paso 2: Probar el videojuego en tu PC (Visual Studio Code)

1. Abre una terminal en Visual Studio Code (`Terminal > Nueva Terminal` o `Ctrl + ñ`).
2. Instala las dependencias:
   ```bash
   npm install
   ```
3. Inicia el modo de desarrollo:
   ```bash
   npm run dev
   ```
4. Abre en tu navegador **`http://localhost:3000`** para probarlo en PC o usando las herramientas de vista móvil del navegador (`F12`).

---

## ☁️ Paso 3: Subir el proyecto a tu repositorio de GitHub y jugarlo en línea

Este proyecto ya incluye `.github/workflows/deploy.yml` y configuración de rutas relativas (`base: './'`) para publicarse automáticamente en **GitHub Pages** y funcionar igual de bien en celular y computadora.

1. En GitHub, crea un repositorio nuevo (o entra al repositorio donde lo quieras subir, por ejemplo `u-kaax`) y copia su URL HTTPS (`https://github.com/damirks/TU-REPOSITORIO.git`).
2. En la terminal de Visual Studio Code (dentro de la carpeta del proyecto), ejecuta:
   ```bash
   git init
   git add .
   git commit -m "Subir videojuego U K'aax completo"
   git branch -M main
   git remote add origin https://github.com/damirks/TU-REPOSITORIO.git
   git push -u origin main
   ```
3. En tu repositorio de GitHub, ve a **Settings > Pages**.
4. En **Build and deployment > Source**, selecciona **GitHub Actions**.
5. Espera ~1 minuto a que termine el flujo automático en la pestaña **Actions** y abre el enlace público generado por GitHub Pages para jugarlo desde cualquier PC o celular.
