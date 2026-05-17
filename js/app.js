const AppState = {
    saints: [],
    locations: [],
    timeline: [],
    tab: 'directory',
    searchQuery: '',
    modalActive: false
};

document.addEventListener('DOMContentLoaded', async () => {
    await loadData();
    setupNavigation();
    setupSearch();
    setupModal();
    renderDirectory();
    renderTimelineData();
    initMap(AppState.locations, AppState.saints);
});

async function loadData() {
    try {
        const [saintsRes, locsRes, timeRes] = await Promise.all([
            fetch('./data/saints.json'),
            fetch('./data/locations.json'),
            fetch('./data/timeline.json')
        ]);
        AppState.saints = await saintsRes.json();
        AppState.locations = await locsRes.json();
        AppState.timeline = await timeRes.json();
    } catch (error) {
        console.error("Failed to fetch historical data from local JSON. Check relative paths:", error);
    }
}

function setupNavigation() {
    const tabs = document.querySelectorAll('.tab-btn');
    const contents = document.querySelectorAll('.tab-content');

    tabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            tabs.forEach(t => {
                t.classList.remove('bg-slate-800', 'text-white');
                t.classList.add('text-slate-300', 'hover:bg-slate-700', 'hover:text-white');
            });
            e.target.classList.add('bg-slate-800', 'text-white');
            e.target.classList.remove('text-slate-300', 'hover:bg-slate-700', 'hover:text-white');

            const targetId = e.target.getAttribute('data-target');
            AppState.tab = targetId;

            contents.forEach(c => {
                c.classList.remove('active');
                if (c.id === targetId) c.classList.add('active');
            });

            // Trigger map resize workaround for hidden divs
            if (targetId === 'map' && window.LeafletMap) {
                setTimeout(() => window.LeafletMap.invalidateSize(), 150);
            }
        });
    });
}

function setupSearch() {
    const searchInput = document.getElementById('search-input');
    searchInput.addEventListener('input', (e) => {
        AppState.searchQuery = e.target.value.toLowerCase();
        renderDirectory();
    });
}

function renderDirectory() {
    const grid = document.getElementById('directory-grid');
    grid.innerHTML = '';

    const filtered = AppState.saints.filter(s => {
        const term = AppState.searchQuery;
        return s.name.romaji.toLowerCase().includes(term) || 
               s.role.toLowerCase().includes(term) || 
               s.order.toLowerCase().includes(term);
    });

    filtered.forEach(saint => {
        const card = document.createElement('div');
        card.className = 'bg-slate-800 border border-slate-700 rounded-lg p-5 hover:bg-slate-750 transition-colors shadow-sm cursor-pointer hover:border-brand-accent group';
        card.innerHTML = `
            <div class="flex justify-between items-start mb-2">
                <h3 class="text-xl font-bold font-serif text-slate-100 group-hover:text-brand-accent transition-colors">${saint.name.romaji}</h3>
                <span class="px-2 py-1 text-xs font-semibold bg-slate-900 text-slate-400 rounded-full border border-slate-700">${saint.order}</span>
            </div>
            <p class="text-sm text-slate-400 mb-4">${saint.name.kanji}</p>
            <div class="text-sm text-slate-300 space-y-1">
                <p><strong class="text-slate-500">Role:</strong> ${saint.role}</p>
                <p><strong class="text-slate-500">Life:</strong> ${saint.birth_death}</p>
            </div>
            <div class="mt-4 pt-3 border-t border-slate-700 text-right">
                <span class="text-xs text-brand-accent font-semibold uppercase tracking-wider group-hover:underline">Read Biography</span>
            </div>
        `;
        card.addEventListener('click', () => openModal(saint));
        grid.appendChild(card);
    });
}

function setupModal() {
    const modal = document.getElementById('saint-modal');
    const overlay = document.querySelector('.modal-overlay');
    const closeBtn = document.querySelector('.modal-close');

    const close = () => {
        modal.classList.add('opacity-0', 'pointer-events-none');
        document.body.classList.remove('modal-active');
    };

    overlay.addEventListener('click', close);
    closeBtn.addEventListener('click', close);
}

function openModal(saint) {
    const loc = AppState.locations.find(l => l.id === saint.location_id);
    
    document.getElementById('modal-name-romaji').textContent = saint.name.romaji;
    document.getElementById('modal-name-kanji').textContent = saint.name.kanji;
    document.getElementById('modal-role').textContent = saint.role;
    document.getElementById('modal-order').textContent = saint.order;
    document.getElementById('modal-lifespan').textContent = saint.birth_death;
    document.getElementById('modal-martyred').textContent = saint.date_of_martyrdom || 'N/A';
    document.getElementById('modal-location').textContent = loc ? `${loc.name} (${loc.prefecture})` : 'Unknown';
    document.getElementById('modal-bio').textContent = saint.bio;

    const miraclesList = document.getElementById('modal-miracles');
    miraclesList.innerHTML = '';
    saint.associated_miracles.forEach(m => {
        const li = document.createElement('li');
        li.textContent = m;
        miraclesList.appendChild(li);
    });

    const modal = document.getElementById('saint-modal');
    modal.classList.remove('opacity-0', 'pointer-events-none');
    document.body.classList.add('modal-active');
}