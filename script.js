
const bounds = [[40.0, 45.0], [56.0, 90.0]]; // границы (слегка больше Казахстана)
const map = L.map('map', {
  center: [48.0, 67.0],
  zoom: 5,
  minZoom: 4,
  maxZoom: 12,
  maxBounds: bounds,
  maxBoundsViscosity: 1.0
});

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '© OpenStreetMap'
}).addTo(map);

// Добавляем кастомную кнопку геолокации (плавающую чуть выше зума)
const LocControl = L.Control.extend({
  onAdd: function(map) {
    const container = L.DomUtil.create('div', 'loc-btn-container leaflet-control');
    const btn = L.DomUtil.create('button', 'loc-btn', container);
    btn.title = 'Моё местоположение';
    btn.innerHTML = '<img src="data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\'><path fill=\'%231976d2\' d=\'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0-6a1 1 0 0 1 1 1v2.07a8.001 8.001 0 0 1 0 15.86V23a1 1 0 0 1-2 0v-2.07a8.001 8.001 0 0 1 0-15.86V3a1 1 0 0 1 1-1z\'/></svg>';

    L.DomEvent.disableClickPropagation(container);
    L.DomEvent.on(btn, 'click', () => {
      locateUser();
    });
    return container;
  }
});
map.addControl(new LocControl({ position: 'bottomright' }));

function locateUser() {
  map.locate({ setView: true, maxZoom: 12 });
}

map.on('locationfound', function(e) {
  const radius = e.accuracy ? e.accuracy/2 : 50;
  L.marker(e.latlng).addTo(map).bindPopup('Вы здесь (погрешность ' + Math.round(radius) + ' м)').openPopup();
  L.circle(e.latlng, radius).addTo(map);
});

map.on('locationerror', function(e) {
  alert('Не удалось определить местоположение: ' + e.message);
});

// Загрузка данных и создание меток
fetch('data.json').then(r => r.json()).then(data => {
  data.forEach((obj, idx) => {
    const marker = L.marker([obj.lat, obj.lng]).addTo(map);

    // Popup: мини фото слева + короткий текст + кнопка "Подробнее"
    const popupHtml = `
      <div class="popup-inner">
        <img src="${obj.image}" alt="${obj.name}"/>
        <div class="text">
          <div class="short"><strong>${obj.name}</strong><br>${obj.shortDescription}</div>
          <a href="#" class="more-btn" data-idx="${idx}">Подробнее</a>
        </div>
      </div>
    `;
    marker.bindPopup(popupHtml, { maxWidth: 300 });

    // Обработка клика на кнопке "Подробнее" внутри popup
    marker.on('popupopen', function() {
      const btn = document.querySelector('.more-btn[data-idx="${idx}"], .more-btn[data-idx="' + idx + '"]');
      if (btn) {
        btn.addEventListener('click', function(e) {
          e.preventDefault();
          openModal(obj);
          marker.closePopup();
        });
      }
    });
  });
});

// Модалка
const modal = document.getElementById('modal');
const modalTitle = document.getElementById('modal-title');
const modalImage = document.getElementById('modal-image');
const modalFull = document.getElementById('modal-full');
const modalClose = document.getElementById('modal-close');

function openModal(obj) {
  modalTitle.textContent = obj.name;
  modalImage.src = obj.image;
  modalFull.textContent = obj.fullDescription;
  modal.classList.remove('hidden');
  modal.setAttribute('aria-hidden', 'false');
}

modalClose.addEventListener('click', () => {
  modal.classList.add('hidden');
  modal.setAttribute('aria-hidden', 'true');
});

// Закрытие модалки по клику вне контента
modal.addEventListener('click', (e) => {
  if (e.target === modal) {
    modal.classList.add('hidden');
    modal.setAttribute('aria-hidden', 'true');
  }
});
