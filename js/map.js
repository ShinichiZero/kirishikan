function initMap(locations, saints) {
    if (typeof L === 'undefined') {
        console.error('Leaflet.js is not loaded.');
        return;
    }

    const map = L.map('map-container', {
        center: [34.0, 133.0], // Center on Japan roughly
        zoom: 6,
        scrollWheelZoom: false // Mobile friendly
    });

    window.LeafletMap = map; // Export for window resize workaround in app.js

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 19
    }).addTo(map);

    const customIcon = L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="background-color: #991b1b; width: 14px; height: 14px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 4px rgba(0,0,0,0.5);"></div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10]
    });

    locations.forEach(loc => {
        const marker = L.marker([loc.coordinates.lat, loc.coordinates.lng], { icon: customIcon }).addTo(map);

        const localSaints = saints.filter(s => s.location_id === loc.id);
        let listHtml = localSaints.map(s => `<li class="border-b border-slate-700 py-1 last:border-0 hover:bg-slate-700 text-sm cursor-pointer">${s.name.romaji}</li>`).join('');

        if (listHtml === '') listHtml = '<li class="text-slate-500 italic text-sm py-1">No recorded martyrs</li>';

        const popupContent = `
            <div class="p-2 min-w-[200px] bg-slate-800 text-slate-200" style="margin: -1px;">
                <h4 class="font-bold font-serif text-lg mb-1 border-b border-brand-accent pb-1">${loc.name}</h4>
                <p class="text-xs text-slate-400 mb-2">${loc.prefecture}</p>
                <p class="text-xs italic mb-3 text-slate-300">${loc.significance}</p>
                <div class="max-h-32 overflow-y-auto">
                    <ul class="list-none m-0 p-0 text-slate-100">
                        ${listHtml}
                    </ul>
                </div>
            </div>
        `;

        // Adjust Leaflet popup styling globally via custom container class injection since direct Tailwind is tricky on unmounted DOM
        marker.bindPopup(popupContent, {
            className: 'custom-popup-bg',
            minWidth: 220
        });
    });
}