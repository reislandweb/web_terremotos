# 🌋 Proyecto Web de Terremotos 2D - Guía Paso a Paso

¡Bienvenido al plan de desarrollo de tu aplicación web de terremotos! Este documento está diseñado para llevarte de la mano, paso a paso, desde la estructura inicial hasta la conexión con datos reales usando HTML, CSS y JavaScript nativo.

---

## 🛠️ Tecnologías y Librerías

- **HTML5:** Estructura semántica.
- **CSS3:** Flexbox, CSS Grid y Variables (`:root`).
- **JavaScript (ES6+):** Fetch API, manipulación del DOM y manejo de eventos.
- **Leaflet.js:** Librería ligera de mapas interactivos 2D.
- **USGS Earthquake API:** Fuente oficial y gratuita de datos sísmicos en tiempo real.

---

## 🎨 Paleta de Colores (`:root` CSS)

Copia y pega este bloque al principio de tu archivo `style.css`. Define los colores base de la interfaz (modo oscuro tecnológico) y los tonos por magnitud sísmica:

```css
:root {
  /* Fondos y Paneles */
  --bg-main: #111827;          /* Azul/Gris muy oscuro para el fondo general */
  --bg-card: #1f2937;          /* Gris oscuro para tarjetas y paneles */
  --bg-card-hover: #374151;    /* Estado hover de las tarjetas */
  --border-color: #374151;     /* Bordes finos */

  /* Textos */
  --text-primary: #f9fafb;     /* Texto principal (blanco suave) */
  --text-secondary: #9ca3af;   /* Texto secundario (gris claro) */
  --text-muted: #6b7280;       /* Detalles y horas (gris oscuro) */

  /* Magnitudes y Alertas (Escala Sísmica) */
  --mag-low: #84cc16;          /* Verde (Magnitud < 4.0) */
  --mag-medium: #eab308;       /* Amarillo (Magnitud 4.0 - 4.9) */
  --mag-high: #f97316;         /* Naranja (Magnitud 5.0 - 5.9) */
  --mag-severe: #ef4444;       /* Rojo (Magnitud >= 6.0) */

  /* UI & Acentos */
  --accent-color: #3b82f6;     /* Azul interactivo para botones y active states */
  --shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.3);
}
```

---

## 🚀 Hoja de Ruta Paso a Paso

### **Fase 1: Estructura Base (HTML)**
1. **Crear la estructura de archivos:**
   - `index.html`
   - `style.css`
   - `main.js`
2. **Cargar Leaflet.js en `index.html`:**
   - Incluir el CSS de Leaflet en el `<head>`.
   - Incluir el JS de Leaflet antes del cierre de `</body>`.
3. **Estructura Layout en HTML:**
   - `<header>`: Logo de la app, título ("Seismo") y filtros rápidos (select de magnitudes).
   - `<main>` con dos secciones principales:
     - Panel lateral (`<aside>`): Lista de últimos terremotos.
     - Contenedor del mapa (`<section id="map">`).

---

### **Fase 2: Estilos y Layout (CSS)**
1. **Reset y Variables:** Pegar el bloque `:root` al inicio de `style.css`.
2. **Layout Principal:**
   - Usar **CSS Grid** o **Flexbox** para que el mapa ocupe la mayor parte de la pantalla y la lista quede en un lateral.
3. **Estilar la Lista de Sismos:**
   - Tarjetas con `background-color: var(--bg-card)`.
   - Borde izquierdo de color dinámico según la magnitud.
4. **Dimensionar el Mapa:**
   - Asegurarse de que el div `#map` tenga una altura definida (ej. `height: 100vh;` o `height: calc(100vh - 80px);`).

---

### **Fase 3: Inicialización del Mapa (JS & Leaflet)**
1. **Crear el mapa base en `main.js`:**
   ```javascript
   const map = L.map('map').setView([20, 0], 2); // Vista global inicial
   ```
2. **Añadir la capa de mosaico (Tiles):**
   - Usar las capas oscuras de CartoDB (ideales para la paleta de colores de la app):
   ```javascript
   L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
     attribution: '&copy; OpenStreetMap &copy; CARTO',
     maxZoom: 19
   }).addTo(map);
   ```

---

### **Fase 4: Petición a la API (Fetch JS)**
1. **Definir la URL de la API de USGS:**
   - URL para los terremotos de las últimas 24h:
     `https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson`
2. **Hacer el `fetch`:**
   - Crear una función `obtenerTerremotos()` con `async/await`.
   - Recibir los datos en formato JSON (GeoJSON).

---

### **Fase 5: Pintar los Datos en el Mapa y la Lista**
1. **Recorrer el array de sismos (`features`):**
   - Extraer `coordinates` (longitud, latitud, profundidad) y `properties` (magnitud, lugar, tiempo).
2. **Dibujar en el mapa:**
   - Usar `L.circleMarker([lat, lon], {...})` para colocar círculos.
   - Definir el radio del círculo según la magnitud (`radio = mag * 3`).
   - Definir el color según la magnitud usando las variables de CSS.
   - Añadir un popup a cada círculo con información básica.
3. **Pintar la lista lateral:**
   - Generar tarjetas dinámicas en el DOM para cada sismo.
   - Añadir un evento `click` a cada tarjeta para que al hacer clic, el mapa vuele hasta ese punto (`map.flyTo([lat, lon], 7)`).

---

### **Fase 6: Filtros e Interacción (Mejoras)**
1. Escuchar el cambio en el selector de filtros (ej. "Ver solo magnitud > 4.5").
2. Limpiar marcadores y volver a pintar la lista según el filtro seleccionado.

Como debera quedar la web ====> img/resultadoWeb.jpg