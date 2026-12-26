# Dachsy Devs — sitio web

Sitio estático en HTML, CSS y JavaScript. No necesita Node.js, base de datos ni compilación.

## Estructura
- `index.html`: página principal.
- `404.html`: página personalizada de error 404.
- `styles.css`: estilos globales y diseño responsive.
- `main.js`: navegación móvil accesible, carrusel, modales de video/láminas y formulario.
- `vercel.json`: headers de seguridad, `cleanUrls` y caché para `/assets/*`.
- `robots.txt` y `sitemap.xml`: configuración básica de indexación para buscadores.
- `assets/logo.webp`: logo de la marca.
- `assets/og-cover-v4.jpg`: imagen Open Graph (`1200×630`, JPEG baseline < 100 KB) con composición centrada compatible con tarjetas grandes y recorte cuadrado de WhatsApp.
- `assets/apple-touch-icon.png`: ícono para accesos directos en iOS (`180×180`).
- `assets/hero-cubo-loop.mp4` y `assets/hero-cubo-poster.jpg`: video institucional en reproducción continua para el Hero.
- `assets/cypress-e2e-demo.mp4` y `assets/cypress-poster.jpg`: demo de automatización E2E con Cypress sobre Up! Pet & Garden Shop.
- `assets/cypress-admin-shop-demo.mp4` y `assets/cypress-admin-shop-poster.jpg`: demo de prueba E2E automatizada en la nube integrando MultiPet Admin + Up! Pet & Garden Shop.
- `assets/up-pet-ecommerce-demo.mp4`: video optimizado para web del flujo de compra de Up! Pet & Garden Shop.
- `assets/up-pet-poster.jpg`: portada previa del video de Up! Pet & Garden Shop.
- `assets/vyro-sport-demo.mp4`: video optimizado para web del avance de VYRO SPORT.
- `assets/vyro-poster.jpg`: portada previa del video de VYRO SPORT.
- `assets/vyro-login.jpg`: captura de la pantalla de inicio de sesión de VYRO SPORT.
- `assets/multipet-admin.jpg`: captura de la pantalla de acceso de MultiPet Admin.
- `assets/cubo-slides/slide-01.jpg` a `slide-10.jpg`: las 10 láminas de la presentación de arquitectura y visión de CUBO 1.0 para el visor interactivo.
- `assets/cubo-1.0-manual-de-usuario.pdf`: manual de usuario descargable de CUBO 1.0 (15 páginas).

## Probar localmente
Abrí `index.html` en el navegador o ejecutalo desde Visual Studio Code con Live Server.

## Publicar
La carpeta completa `dachsy-devs` es la raíz del sitio.

- **Vercel:** importá el repositorio, Framework Preset `Other`, Build command vacío y Output Directory `.`.
- **Netlify:** importá el repositorio de GitHub o arrastrá la carpeta. Build command: vacío. Publish directory: `.`.
- **GitHub Pages:** subí los archivos al repositorio y habilitá Pages desde la rama principal, carpeta raíz (`/`).

## Contacto y formulario
- **WhatsApp:** `+54 9 11 7366-8190`
- **Email:** `dachsydevs@gmail.com`
- El formulario de contacto envía las consultas vía [Web3Forms](https://web3forms.com/) directamente a `dachsydevs@gmail.com` (sin backend y con respuesta inmediata).

## Pendientes recomendados
1. Agregar enlaces oficiales de redes sociales (LinkedIn, Instagram, etc.) cuando estén activos.
2. Configurar dominio propio en Vercel y verificar HTTPS.

Tecnologías: HTML5, CSS3 y JavaScript nativo. Diseño responsive.
