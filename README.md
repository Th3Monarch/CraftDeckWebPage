# CraftDeck Web — Página Oficial de Descargas

Sitio web estático para descargar los ejecutables oficiales de **CraftDeck (Minecraft Server Manager v4.0)** directamente desde **GitHub Releases**.

## Características
- **Sincronización en vivo con GitHub Releases API**: detecta automáticamente la última versión de `Th3Monarch/Local-Minecraft-Installer`, selecciona el ejecutable `.exe` de Windows, muestra tamaño, descargas, changelog y verifica SHA-256.
- **Tráiler oficial 1080p 60 fps** integrado en la página (`assets/craftdeck-trailer.mp4`).
- **Bilingüe ES / EN** con selector instantáneo y persistencia en `localStorage`.
- **100% estático y sin dependencias**: listo para **GitHub Pages**, **Vercel**, **Netlify** o **Cloudflare Pages** (incluye `.github/workflows/pages.yml`).

## Configurar el repositorio de Releases
Edita la constante `CONFIG` al inicio de `app.js`:

```js
const CONFIG = {
  owner: 'Th3Monarch',
  repo: 'Local-Minecraft-Installer',
  defaultAssetName: 'MinecraftServerManager.exe',
};
```

> **Nota**: Para que los visitantes puedan consultar la API de GitHub Releases sin iniciar sesión, el repositorio `Local-Minecraft-Installer` debe ser **público** y tener al menos un Release publicado con el ejecutable `.exe` adjunto.
