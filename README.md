# CraftDeck Web — Portal Oficial

Sitio web estático oficial para descargar **CraftDeck (v4.1.0)** para Windows y Linux (`x86_64` Beta) directamente desde **GitHub Releases**.

## Características
- **Fuente única de verdad (`release-config.js`)**: centraliza versión, enlaces oficiales, redes y assets de respaldo (`v4.1.0`), sincronizándose en vivo con la API pública de GitHub Releases (`Th3Monarch/CraftDeck-V4`).
- **Capturas reales de la aplicación** optimizadas en WebP (`assets/screenshots/`) y fondos del Estudio de Personalización (`assets/themes/`).
- **Selector de SO y verificación SHA-256** para Windows (Setup `.exe` / Portable `.exe` + PowerShell) y Linux (`x86_64` Beta `.AppImage` / `.deb` + `sha256sum`).
- **Tráiler oficial 1080p 60 fps** bajo demanda (`assets/craftdeck-trailer.mp4`).
- **Multilenguaje (`ES`, `EN`, `PT`, `FR`, `DE`)** con selector desplegable, carga diferida desde `locales/`, detección automática del navegador (`?lang=` opcional) y persistencia en `localStorage` (`craftdeck-web-lang`), además del banner de consentimiento de cookies traducido.
- **Cero dependencias de build**: listo para **Vercel** (incluye funciones serverless en `api/` intactas) y **GitHub Pages** (`.github/workflows/pages.yml`).

## Actualizar versión de respaldo
Edita `fallbackRelease` en `release-config.js`. La página se sincroniza automáticamente con el último release público en GitHub.
