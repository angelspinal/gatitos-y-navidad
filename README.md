<p align="center">
  <img src="assets/gatito.jpeg" alt="Gatito" width="220">
</p>

# Cuenta regresiva navideña en ASCII

Mini proyecto web hecho con **HTML, CSS y JavaScript puro** (sin librerías) que muestra una cabaña acogedora en arte ASCII y pixel art, con un árbol de Navidad en espiral, tres gatitos animados y una cuenta regresiva hasta el **24 de diciembre**.

Todo se dibuja en un solo `<canvas>` usando caracteres de texto, con iluminación, brillos y reflejos de color.

> Base de la animación del árbol: [@coding.stella](https://www.instagram.com/coding.stella). Este proyecto la amplía con escenario, gatos, alfombra, iluminación y contador.

---

## Características

- **Árbol en espiral:** tres cintas de follaje que se enroscan hacia arriba, con hebras de luces doradas, arcoíris y azul hielo, bulbos de colores, adornos, regalos y una estrella con rayos.
- **Luces con rebote:** los focos pulsan en una onda que sube por el árbol, tienen resplandor propio y proyectan manchas de color sobre la alfombra y el piso. Al apagarlas se desvanecen suavemente.
- **Cabaña ASCII:** paredes y piso de madera con perspectiva, ventana nocturna con luna y nieve cayendo, puerta con corona, chimenea con fuego animado, repisa con medias y velas, reloj, cuadros, guirnalda de luces y una poinsettia.
- **Alfombra en perspectiva:** calculada con la misma cámara del árbol, así que siempre queda alineada con la base.
- **Tres gatos en pixel art:** uno negro, uno blanco con manchas negras y un calicó, con la misma plantilla y distintos colores. Caminan con un ciclo de 6 poses, se sientan, parpadean, se lavan, se huelen, se persiguen, se dan zarpazos o se sientan juntos.
- **Cuenta regresiva:** días, horas, minutos y segundos hasta el 24 de diciembre. Si la fecha ya pasó, cuenta hacia el 24 del año siguiente.
- **Interfaz pixelada:** contador y botón con bordes de píxeles, fuente retro y separadores parpadeantes.
- **Interactivo:** los clics lanzan ondas de caracteres.

---

## Cómo ejecutarlo

No necesita instalación ni servidor.

1. Descarga o clona el proyecto.
2. Abre `index.html` en tu navegador (se recomienda Chrome, Edge o Firefox actualizados).

Las fuentes se cargan desde Google Fonts, así que necesitas conexión a internet la primera vez. Sin conexión funciona igual con una fuente monoespaciada del sistema.

---

## Controles

| Acción | Efecto |
|---|---|
| Clic en la pantalla | Onda de caracteres en ese punto |
| Botón **Apagar luces / Encender luces** | Apaga o enciende las luces con transición suave |
| Tecla `L` | Igual que el botón de luces |
| Tecla `Espacio` | Pausa o reanuda la animación |
| Tecla `R` | Reinicia la animación de entrada |

Parámetro opcional en la URL: `index.html?t=10` congela la animación en el segundo 10, útil para tomar capturas.

---

