# Secuencial vs Segmentado — Simulador visual

Aplicación web para explicar de forma visual e interactiva la diferencia entre un **procesador secuencial** y un **procesador segmentado (pipeline)** en el curso de Estructura de Computadores.

## Cómo usar

1. Abre el archivo `index.html` en tu navegador (doble clic o arrastra a Chrome/Edge/Firefox).
2. O sirve la carpeta con un servidor local, por ejemplo:
   - Con Python: `python -m http.server 8080` y entra en `http://localhost:8080`
   - Con Node: `npx serve .` y abre la URL que indique

## Controles

- **Siguiente ciclo** / **Anterior**: avanza o retrocede un ciclo de reloj.
- **Play**: animación automática ciclo a ciclo.
- **Reiniciar**: vuelve al ciclo 0.

## Contenido

- **Arriba**: lista de instrucciones del programa (5 por defecto).
- **Izquierda**: ejecución **secuencial** (cada instrucción termina sus 5 etapas antes de que empiece la siguiente).
- **Derecha**: ejecución **segmentada** (varias instrucciones en distintas etapas a la vez).
- **Resumen**: ciclos transcurridos, instrucciones completadas y ciclos totales en ambos modos.

Las etapas del pipeline son: **IF** (Fetch), **ID** (Decode), **EX** (Execute), **MEM**, **WB** (Write Back).
