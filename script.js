const defaultView = {
  center: [20, 0],
  zoom: 2,
};

const statusEl = document.querySelector('#status');
const locateBtn = document.querySelector('#locate-btn');
const resetBtn = document.querySelector('#reset-btn');
const clearBtn = document.querySelector('#clear-btn');

const map = L.map('map').setView(defaultView.center, defaultView.zoom);

const streets = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; OpenStreetMap contributors',
});

const terrain = L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
  maxZoom: 17,
  attribution:
    'Map data: &copy; OpenStreetMap contributors, SRTM | Map style: &copy; OpenTopoMap',
});

streets.addTo(map);

L.control.layers(
  {
    Streets: streets,
    Terrain: terrain,
  },
  {},
  { position: 'topright' }
).addTo(map);

const markerGroup = L.layerGroup().addTo(map);

function setStatus(message) {
  statusEl.textContent = message;
}

function formatCoordinate(value, positiveDirection, negativeDirection) {
  const direction = value >= 0 ? positiveDirection : negativeDirection;
  return `${Math.abs(value).toFixed(4)}° ${direction}`;
}

map.on('click', (event) => {
  const { lat, lng } = event.latlng;
  const marker = L.marker([lat, lng]).addTo(markerGroup);

  marker.bindPopup(
    `<strong>Custom marker</strong><br />${formatCoordinate(lat, 'N', 'S')}, ${formatCoordinate(
      lng,
      'E',
      'W'
    )}`
  );

  setStatus(`Marker added at ${lat.toFixed(4)}, ${lng.toFixed(4)}.`);
});

locateBtn.addEventListener('click', () => {
  if (!navigator.geolocation) {
    setStatus('Geolocation is not available in this browser.');
    return;
  }

  setStatus('Finding your location…');

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const { latitude, longitude } = position.coords;

      map.flyTo([latitude, longitude], 12, {
        duration: 1.4,
      });

      L.circle([latitude, longitude], {
        radius: 60,
        color: '#2563eb',
        fillColor: '#60a5fa',
        fillOpacity: 0.35,
      })
        .addTo(markerGroup)
        .bindPopup('Approximate current location');

      setStatus(`Centered map on ${latitude.toFixed(4)}, ${longitude.toFixed(4)}.`);
    },
    () => {
      setStatus('Could not retrieve your location.');
    },
    {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0,
    }
  );
});

resetBtn.addEventListener('click', () => {
  map.flyTo(defaultView.center, defaultView.zoom, { duration: 1.2 });
  setStatus('Map reset to default global view.');
});

clearBtn.addEventListener('click', () => {
  markerGroup.clearLayers();
  setStatus('All markers cleared.');
});
