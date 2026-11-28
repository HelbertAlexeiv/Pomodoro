# Pomodoro

Temporizador sencillo basado en la técnica Pomodoro, hecho con React + Vite.

## Funciones

- Tres modos: **Pomodoro** (25 min), **Descanso corto** (5 min) y **Descanso largo** (15 min).
- Duraciones configurables desde el botón de ajustes (1–120 min).
- Iniciar, pausar y reiniciar el temporizador.
- Tiempo exacto aunque la pestaña esté en segundo plano (se calcula con el reloj, no contando ticks).
- Al terminar un periodo suena un aviso, se muestra una notificación del navegador
  si la pestaña no está visible, y pasa automáticamente al siguiente modo
  (descanso largo cada 4 pomodoros).
- Contador de pomodoros completados.
- El estado (modo, tiempo, contador y ajustes) se guarda en `localStorage` y sobrevive a recargas.
- El tiempo restante se muestra en el título de la pestaña.

## Uso

```bash
npm install     # instalar dependencias
npm run dev     # servidor de desarrollo en http://localhost:5173
npm run build   # build de producción en dist/
npm run preview # previsualizar el build
npm run lint    # lint con oxlint
```

## Despliegue

La app se publica en GitHub Pages: https://helbertalexeiv.github.io/Pomodoro/

Cada push a `main` ejecuta el workflow `.github/workflows/deploy.yml`, que compila
el proyecto y publica `dist/`. Requiere tener **Settings → Pages → Source: GitHub Actions**.

Si cambia el nombre del repositorio, hay que actualizar `base` en `vite.config.js`.
