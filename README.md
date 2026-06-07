# TBH Market — Task Bar Hero Price Viewer

Web para ver precios e items del Steam Community Market de TBH: Task Bar Hero.

## Estructura

```
tbh-market/
├── server.js        ← Proxy Node.js (resuelve CORS con Steam)
├── package.json
└── public/
    └── index.html   ← Frontend
```

## Correr en local

```bash
node server.js
# Abre http://localhost:3000
```

## Deploy en producción

### Opción A — Railway (recomendado, gratis)
1. Sube la carpeta a un repo de GitHub
2. Ve a https://railway.app → New Project → Deploy from GitHub
3. Selecciona el repo, Railway detecta el `package.json` y despliega automáticamente
4. Tu URL será algo como `https://tbh-market.up.railway.app`

### Opción B — Render (gratis)
1. Sube a GitHub
2. Ve a https://render.com → New Web Service
3. Conecta el repo, Build Command: (vacío), Start Command: `node server.js`
4. Free tier incluye 750 h/mes

### Opción C — VPS propio
```bash
git clone <tu-repo>
cd tbh-market
npm start
# Usa nginx como reverse proxy apuntando a :3000
```

## Notas
- El proxy cachea las respuestas de Steam 5 minutos para no saturar la API.
- No requiere ninguna API key de Steam.
- Los precios están en USD según devuelve Steam.
