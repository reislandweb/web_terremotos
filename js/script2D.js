console.log("Hola mundo")


var map = L.map("map").setView([0, 0], 3);

var Stadia_AlidadeSatellite = L.tileLayer('https://tiles.stadiamaps.com/tiles/alidade_satellite/{z}/{x}/{y}{r}.{ext}', {
	minZoom: 0,
	maxZoom: 20,
	attribution: '&copy; CNES, Distribution Airbus DS, © Airbus DS, © PlanetObserver (Contains Copernicus Data) | &copy; <a href="https://www.stadiamaps.com/" target="_blank">Stadia Maps</a> &copy; <a href="https://openmaptiles.org/" target="_blank">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
	ext: 'jpg'
}).addTo(map);


async function getData() {
	try{
		const res = await fetch("https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson");
		const data = await res.json();
		return data;
	}catch(error){
		console.error("Error. Hubo algun problema: ", error);
	}
};

const dataLayer = L.layerGroup().addTo(map);

function printData(data) {

	dataLayer.clearLayers();
	const sismosOrdenados = data.features.sort((a, b) => b.properties.mag - a.properties.mag);
	
	const labelsGrafica = [];
	const seriesGrafica = [];

	sismosOrdenados.forEach((brand) =>  {
		const title = brand.properties.title;
		const dateEvent = new Date(brand.properties.time);
		const location = brand.properties.place
		const coordinates = [
			brand.geometry.coordinates[1],
			brand.geometry.coordinates[0],
		];
		const code = brand.properties.code;
		const magExtent = brand.properties.mag;
		const colorSismo = getColor(magExtent);

		//Grafica...
		labelsGrafica.push(brand.properties.title.slice(0, 3));
    	seriesGrafica.push(brand.properties.mag);

		const circle = L.circle(coordinates,{
			color: '#000',               
            weight: 1,                      
            fillColor: colorSismo,
            fillOpacity: 1,               
            radius: magExtent * 20000
			})
			.bindPopup(`
				- Titulo: ${title}
				<br>
				- Fecha de Evento: ${dateEvent}
				<br>
				- Localizacion: ${location}
				<br>
				- Codigo: ${code}
				<br>
				- MAG: ${magExtent}
				<br>
				 <button class='save-btn material-symbols-outlined'>favorite</button>
				`);
				
				const printData =
						 `
							<div class="tarjeta" style="--color-sismo: ${colorSismo};">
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
						document.querySelector('.columna-izquierda').innerHTML += printData;
					

					// new Chartist.Bar('#grafica', {
					// 	labels: labelsGrafica,
					// 	series: [seriesGrafica]
					// 	}, {
					// 	seriesBarDistance: 1,
					// 	reverseData: true,
					// 	axisY: {
					// 		offset: 10,
					// 		onlyInteger: true,
					// 		low: 0,
					// 		high: 10
					// 	},
					// 	axisX: {
					// 		offset: 0
					// 	}
					// 	});

				dataLayer.addLayer(circle);
				circle.on("popupopen", () => {
					const saveBtn = document.querySelector(".save-btn");
					saveBtn.addEventListener("click", () => {
					alert(`Terremoto guardado: ${title}`)
				})		
		})
		
	})
}
getData().then( data => printData(data));

// -------- FILTRADO -----------

function buscarSismos() {

	const dateStart = document.getElementById('date-start').value
	const dateEnd = document.getElementById('date-end').value
	const magInput = document.getElementById('magnitud').value;

	const url = `https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&starttime=${dateStart}&endtime=${dateEnd}&minmagnitude=${magInput}&limit=300&orderby=magnitude`;
	
	fetch(url)
		.then(res => res.json())
		.then( data => {

			dataLayer.clearLayers();
			document.querySelector('.columna-izquierda').innerHTML = "";
			const sismosOrdenados = data.features.sort((a, b) => b.properties.mag - a.properties.mag);

			sismosOrdenados.forEach((sismo) =>  {
				const title = sismo.properties.title;
				const location = sismo.properties.place
				const coordinates = [
					sismo.geometry.coordinates[1],
					sismo.geometry.coordinates[0],
				];
				const dateEvent = new Date(sismo.properties.time);
				const code = sismo.properties.code;
				const magExtent = sismo.properties.mag;
				const colorSismo = getColor(magExtent);

				const circle = L.circle(coordinates,{
					color: '#000',               
					weight: 1,                      
					fillColor: colorSismo,
					fillOpacity: 1,               
					radius: magExtent * 20000
				})
				.bindPopup(`
					- Titulo: ${title}
					<br>
					- Fecha: - desde: ${dateStart} - hasta: ${dateEnd}
					<br>
					- Localizacion: ${location}
					<br>
					- Codigo: ${code}
					<br>
					- MAG: ${magExtent}
					<br>
					<button class='save-btn material-symbols-outlined'>favorite</button>
					`);
					const printData =
						 `
							<div class="tarjeta" style="--color-sismo: ${colorSismo};">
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
						document.querySelector('.columna-izquierda').innerHTML += printData;

				dataLayer.addLayer(circle);

				circle.on("popupopen", () => {
					const saveBtn = document.querySelector(".save-btn");
					saveBtn.addEventListener("click", () => {
						alert(`Terremoto guardado: ${title}`)
				})		
			})
		});
		return url;
	})
	.catch(error => console.error('Hubo un error:', error));
}

// buscarSismos().then(data => console.log(data));

document.getElementById('btn').addEventListener('click', () => {
	buscarSismos();
});
// document.getElementById('date-start').addEventListener('change',() => { 
// 	buscarSismos().then(data => console.log(data))
// })
// document.getElementById('date-end').addEventListener('change',() => {
	
// 	buscarSismos().then(data => console.log(data))
// })
// document.getElementById('magnitud').addEventListener('change',() => { 
// 	buscarSismos().then(data => console.log(data))
// })

//------TABLA DE COLORES MAG --------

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

// --------GRAFICAS ---------

// new Chartist.Line('#grafica', {
//   series: [[
//     {x: 1, y: 100},
//     {x: 2, y: 50},
//     {x: 3, y: 25},
//     {x: 5, y: 12.5},
//     {x: 8, y: 6.25}
//   ]]
// }, {
//   axisX: {
//     type: Chartist.AutoScaleAxis,
//     onlyInteger: true
//   }
// });