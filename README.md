# Portfolio — Carlos Pérez Real

Portfolio personal estático (HTML/CSS/JS puro), listo para publicar gratis en GitHub Pages.

Los proyectos están separados en dos bloques dentro de "Proyectos": **Desarrollo Web & Cloud** y
**Videojuegos & Experiencias Interactivas**, para no mezclar ambos perfiles.

## Pendiente de completar

- Las tarjetas de "Cueva íbera virtual", "Body Breakout" y "Juegos serios para rehabilitación" usan
  `assets/project-placeholder-game.svg` porque no había capturas disponibles. Sustitúyelas por capturas
  reales (PNG/JPG) de cada proyecto cuando las tengas.
- El proyecto "Plataforma de formación digital" (IRTIC/IDOCAL) usa `assets/project-placeholder.svg`
  por el mismo motivo.
- QuizViu ya usa capturas reales extraídas de tu presentación de defensa del TFM
  (`assets/projects/quizviu/`).

## Personalizar contenido

Edita `index.html`:
- Ajusta "Sobre mí" si cambia tu situación (nuevo puesto, nuevas líneas de investigación, etc).
- Actualiza los números de la sección de stats si cambian (tests, SUS, etc).
- Añade o quita tecnologías en "Skills" (están separadas en Web & Cloud y Videojuegos & 3D).
- En "Proyectos", sustituye las imágenes placeholder por capturas reales y actualiza enlaces de
  demo/código cuando los proyectos sean públicos.
- En "Experiencia", añade nuevos puestos arriba del todo del timeline conforme avances.

Colores y tipografía están centralizados en las variables `:root` al principio de `style.css`
(`--bg`, `--accent`, `--accent-2`, etc.) si quieres cambiar la paleta.

## Ver el resultado en local

Solo necesitas abrir `index.html` en el navegador, o servirlo con cualquier servidor estático:

```bash
npx serve .
```

## Publicarlo gratis en GitHub Pages

1. Crea un repositorio nuevo en GitHub, por ejemplo `portfolio`.
2. Sube estos archivos al repositorio:

```bash
git init
git add .
git commit -m "Primer commit del portfolio"
git branch -M main
git remote add origin https://github.com/carlosp2329/portfolio.git
git push -u origin main
```

3. En GitHub, ve a **Settings → Pages**.
4. En "Build and deployment", selecciona **Deploy from a branch**, rama `main`, carpeta `/ (root)`.
5. Guarda. En 1-2 minutos tu sitio estará en `https://carlosp2329.github.io/portfolio/`.

### Alternativa: usar tu portfolio como página principal de tu perfil

Si nombras el repositorio exactamente `carlosp2329.github.io`, el sitio quedará en
`https://carlosp2329.github.io/` (sin subcarpeta), y será la página que se muestra cuando alguien
visita tu perfil de GitHub.

## Estructura

```
.
├── index.html
├── style.css
├── script.js
├── assets/
│   ├── project-placeholder.svg
│   ├── project-placeholder-game.svg
│   └── projects/
│       └── quizviu/
│           ├── 01-inicio.png
│           ├── 02-login.png
│           ├── 03-sala.png
│           ├── 04-pregunta.png
│           └── 05-resultados.png
└── README.md
```
