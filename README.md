# Pulso Abierto

Aplicación web para consultar en tiempo real los precios de **Bitcoin, Ethereum y Solana** usando la API pública de [CoinGecko](https://www.coingecko.com/). Permite elegir la moneda de cotización (USD, EUR o ARS), filtrar por nombre o símbolo, ver el detalle de cada criptomoneda y marcar favoritas, que se conservan después de recargar la página.

Proyecto de la materia Programación Web (Teclab), Actividades 1 a 4. Autor: Ramiro Peralta.

**Aplicación publicada:** https://pulso-abierto-react-azure.vercel.app

## Tecnologías principales

- **React 19** y **TypeScript**
- **Vite**: servidor de desarrollo y build de producción
- **React Router**: navegación entre el listado (`/`) y el detalle (`/criptomonedas/:id`)
- **Zustand** con el middleware `persist`: favoritos globales guardados en `localStorage`
- **Zod**: validación del formulario de consulta
- **Vitest**, **Testing Library** y **jsdom**: pruebas automatizadas
- **ESLint**: análisis estático del código
- **Vercel**: publicación

## Requisitos

- Node.js 22 o superior (incluye npm)
- Git

## Instalación

```bash
git clone https://github.com/peraltaramiro1905-png/pulso-abierto-react.git
cd pulso-abierto-react
npm install
```

## Comandos

| Acción | Comando |
| --- | --- |
| Ejecutar en desarrollo (http://localhost:5173) | `npm run dev` |
| Ejecutar las pruebas | `npm run test` |
| Ejecutar las pruebas en modo observación | `npm run test:watch` |
| Revisar el código con ESLint | `npm run lint` |
| Generar el build de producción (carpeta `dist/`) | `npm run build` |
| Comprobar el build localmente (http://localhost:4173) | `npm run preview` |

## Variables de entorno

El proyecto **no usa variables de entorno**. Consulta la API pública de CoinGecko (`https://api.coingecko.com/api/v3/coins/markets`), que no requiere clave. No hace falta configurar nada en Vercel.

## Estructura

```
src/
  components/   componentes reutilizables (tarjeta, formulario, estado, botón de favorito)
  data/         catálogo de criptomonedas y monedas admitidas
  hooks/        useCotizaciones: coordina la consulta, la carga, el error y el reintento
  pages/        páginas de consulta, detalle y 404
  schemas/      validación con Zod
  services/     coingecko.ts: único archivo que accede a la API
  store/        favoritos.ts: store de Zustand con persistencia
  __tests__/    pruebas con Vitest y Testing Library (favoritos, consulta y servicio)
  test/         setup.ts y datos de ejemplo (las pruebas no consultan la API real)
vercel.json     redirige todas las rutas a index.html (necesario para recargar /criptomonedas/:id)
```

## Publicación en Vercel

- Framework: **Vite** (lo detecta solo)
- Comando de build: `npm run build`
- Directorio de salida: `dist`
- Variables de entorno: ninguna
- `vercel.json` incluye una regla *rewrite* para que una ruta como `/criptomonedas/bitcoin` se pueda abrir o recargar directamente. Sin ella, Vercel buscaría un archivo con ese nombre y respondería 404, porque las rutas las resuelve React Router en el navegador.

## Mejora de mantenibilidad (Actividad 4)

- **Problema identificado:** en `src/hooks/useCotizaciones.ts`, la clave que identifica cada consulta (`moneda|ids|numeroConsulta|intento`) se armaba con la misma plantilla de texto en dos lugares: dentro del efecto, para guardar la respuesta, y fuera de él, para compararla y decidir qué estado mostrar. Si alguien modificaba una de las dos copias y no la otra, las claves dejarían de coincidir y la interfaz quedaría en «Cargando…» para siempre.
- **Cambio realizado:** extraje la función `crearClave(moneda, idsClave, numeroConsulta, intento)` y la usé en los dos lugares. No cambió ningún comportamiento: la clave resultante es exactamente la misma.
- **Cómo comprobé que no hubo regresiones:** `npm run build` y `npm run lint` sin errores. `npm run test` con las 11 pruebas aprobadas; las de `consulta.test.tsx` y `favoritos.test.tsx` pasan por este hook (carga, resultados, sin resultados, error y reintento). Además, comprobé a mano en `npm run dev` que la consulta, el reintento y el detalle siguen funcionando.

## Verificación final

- **Pruebas ejecutadas:** `npm run test`: 3 archivos, 11 pruebas aprobadas. `npm run lint` sin errores.
- **Build generado correctamente:** `npm run build` (`tsc -b && vite build`) sin errores; salida en `dist/`.
- **Preview comprobado:** `npm run preview`: carga, consulta de precios, navegación listado → detalle → listado, favoritos (también después de recargar) y sin errores bloqueantes en la consola.
- **Despliegue realizado:** Vercel, conectado al repositorio de GitHub (rama `main`): https://pulso-abierto-react-azure.vercel.app
- **Fecha de verificación:** 26/11/2026
