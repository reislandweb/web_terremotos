console.log("Hola mundo 3D con Cesium");

// 1. INICIALIZAR EL GLOBO 3D DE CESIUM
// Asegúrate de que en tu HTML tengas un <div id="map"></div>
Cesium.Ion.defaultAccessToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJub25jZSI6IkJCQVBZRnQ4cmtjWC0xd0giLCJqdGkiOiJmOGU4ZDM2Yy1lMDg1LTRjMjQtYWM1My01ZDFjYWExMDNkZWUiLCJpZCI6NTQzODA4LCJzdWIiOiJsdWNhcyBkb3MgcmVpcyBnb21lcyIsImlzcyI6Imh0dHBzOi8vYXBpLmNlc2l1bS5jb20iLCJhdWQiOiJsdWNhcyBkb3MgcmVpcyBnb21lc19kZWZhdWx0IiwiaWF0IjoxNzkzOTY1MDA5fQ.gs4lF5o-xXkbm56ZNVLPRKGG8zGEwRapb-ekw57ehDE';

const viewer = new Cesium.Viewer('map', {
    animation: false,
    timeline: false,
    // baseLayerPicker: false, // Opcional: simplifica los controles por defecto
    // geocoder: false
});

// Función para obtener los datos iniciales de la API
async function getData() {
    try {
        const res = await fetch("https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson");
        const data = await res.json();
        return data;
    } catch(error) {
        console.error("Error. Hubo algún problema: ", error);
    }
};

// Escuchamos clics en la columna izquierda
document.querySelector('.columna-izquierda').addEventListener('click', (event) => {
    // Buscamos si el elemento clicado (o su padre) es una tarjeta
    const tarjeta = event.target.closest('.tarjeta');
    
    if (tarjeta) {
        // Extraemos la longitud y latitud guardadas en los atributos data-*
        const lon = parseFloat(tarjeta.dataset.lon);
        const lat = parseFloat(tarjeta.dataset.lat);

        // Movemos la cámara de Cesium hacia ese punto de forma fluida
        viewer.camera.flyTo({
            destination: Cesium.Cartesian3.fromDegrees(lon, lat, 7000000), // 1.5 millones de metros de altura
            duration: 4.0 // Duración del vuelo en segundos
        });
    }
});


function printData(data) {
    // Limpiar todas las entidades anteriores del globo (equivalente a clearLayers)
    viewer.entities.removeAll();
    
    const sismosOrdenados = data.features.sort((a, b) => b.properties.mag - a.properties.mag);
    
    const labelsGrafica = [];
    const seriesGrafica = [];

    // Limpiar columna izquierda de tarjetas si es necesario
    document.querySelector('.columna-izquierda').innerHTML = "";

    

    sismosOrdenados.forEach((brand) => {
        const title = brand.properties.title;
        const dateEvent = new Date(brand.properties.time);
        const location = brand.properties.place;
        
        // Coordenadas GeoJSON: [longitud, latitud, profundidad]
        const lon = Number(brand.geometry?.coordinates?.[0]);
        const lat = Number(brand.geometry?.coordinates?.[1]);

        const code = brand.properties.code;
        const magExtent = Number(brand.properties?.mag);
        const colorSismo = getColor(magExtent);

        // Datos para la gráfica de Chartist
        labelsGrafica.push(title.slice(0, 3));
        seriesGrafica.push(magExtent);

        // 2. AÑADIR EL SISO COMO CÍRCULO 3D EN CESIUM
        viewer.entities.add({
            position: Cesium.Cartesian3.fromDegrees(lon, lat),
            ellipse: {
                // Cesium mide en metros. Multiplicamos para darle tamaño visual en el globo
                semiMajorAxis: magExtent * 15000, 
                semiMinorAxis: magExtent * 15000,
                material: Cesium.Color.fromCssColorString(colorSismo).withAlpha(0.8),
                outline: true,
                outlineColor: Cesium.Color.BLACK
            },
            // El panel de información lateral o popup por defecto de Cesium
            description: `
                - Titulo: ${title}<br>
                - Fecha de Evento: ${dateEvent}<br>
                - Localizacion: ${location}<br>
                - Codigo: ${code}<br>
                - MAG: ${magExtent}
            `
        });

        // 3. GENERAR TU TARJETA EN LA COLUMNA IZQUIERDA (Igual que antes)
        const printCardHTML = `
    <div class="tarjeta" data-lon="${lon}" data-lat="${lat}" style="--color-sismo: ${colorSismo}; cursor: pointer;">
        <div class="magnitud-container">
            <span class="mag-valor">${magExtent}</span>
        </div>
        <div class="info-container">
            <div class="info-row">
                <span class="label">UBICACIÓN</span>
                <span class="value">${title}</span>
            </div>
            <div class="info-grid">
                <div class="info-col">
                    <span class="label">HORA</span>
                    <span class="value">${dateEvent}</span>
                </div>
            </div>
        </div>
    </div>
`;
        document.querySelector('.columna-izquierda').innerHTML += printCardHTML;
    });

    // Renderizar gráfica Chartist (igual que la tenías)
    new Chartist.Bar('#grafica', {
        labels: labelsGrafica,
        series: [seriesGrafica]
    }, {
        seriesBarDistance: 1,
        reverseData: true,
        axisY: { low: 0, high: 10, onlyInteger: true },
        axisX: { offset: 0 }
    });
}

// Carga inicial
getData().then(data => printData(data));

// -------- FILTRADO -----------
function buscarSismos() {
    const dateStart = document.getElementById('date-start').value;
    const dateEnd = document.getElementById('date-end').value;
    const magInput = document.getElementById('magnitud').value;

    const url = `https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&starttime=${dateStart}&endtime=${dateEnd}&minmagnitude=${magInput}&limit=300&orderby=magnitude`;
    
    fetch(url)
        .then(res => res.json())
        .then(data => {
            printData(data); // Reutilizamos la función de pintado limpiando el globo
        })
        .catch(error => console.error('Hubo un error:', error));
}

document.getElementById('btn').addEventListener('click', () => {
    buscarSismos();
});

// ------ TABLA DE COLORES MAG --------
function getColor(magnitude) {
    return magnitude >= 7.0 ? '#f407e0' :
           magnitude > 6.0 ? '#f20404' : 
           magnitude > 5.0 ? '#f6b205' : 
           magnitude > 4.0 ? '#d4b206' :
           magnitude > 3.0 ? '#f1da06' : 
           magnitude > 2.0 ? '#7e7803' : 
           magnitude > 1.0 ? '#06fa1b' :
           '#f7fcf9';   
}