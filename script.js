const map = L.map('map').setView([48.0196, 66.9237], 5);

// OSM tiles
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '© OpenStreetMap'
}).addTo(map);

fetch('data.json')
  .then(res => res.json())
  .then(data => {
    data.forEach(obj => {
      const marker = L.marker([obj.lat, obj.lng]).addTo(map);

      marker.on('click', () => {
        document.getElementById('card-title').textContent = obj.name;
        document.getElementById('card-image').src = obj.image;
        document.getElementById('card-description').textContent = obj.description;
        document.getElementById('info-card').classList.remove('hidden');
      });
    });
  });

document.getElementById('close-card').addEventListener('click', () => {
  document.getElementById('info-card').classList.add('hidden');
});
