function renderTimelineData() {
    const container = document.getElementById('timeline-container');
    container.innerHTML = '';

    if (!document.getElementById('timeline-styles')) {
        const style = document.createElement('style');
        style.id = 'timeline-styles';
        style.innerHTML = `
            .timeline-dot {
                position: absolute;
                left: -6px;
                top: 24px;
                width: 12px;
                height: 12px;
                background-color: #991b1b;
                border-radius: 50%;
                border: 2px solid #1e293b;
            }
            .custom-popup-bg .leaflet-popup-content-wrapper {
                background: #1e293b;
                color: #f1f5f9;
                border: 1px solid #334155;
            }
            .custom-popup-bg .leaflet-popup-tip {
                background: #1e293b;
            }
        `;
        document.head.appendChild(style);
    }

    if (!AppState.timeline || AppState.timeline.length === 0) {
        container.innerHTML = '<p class="text-slate-500 italic px-6">Timeline data unavailable.</p>';
        return;
    }

    AppState.timeline.forEach((event, idx) => {
        const block = document.createElement('div');
        block.className = 'relative pl-6 sm:pl-8 py-4 group';

        block.innerHTML = `
            <div class="timeline-dot group-hover:bg-red-500 transition-colors"></div>
            <div class="bg-slate-800 p-4 rounded-lg border border-slate-700 shadow-sm group-hover:border-slate-500 transition-colors">
                <span class="text-brand-accent font-bold text-lg inline-block mb-1 font-serif">${event.year}</span>
                <h3 class="text-xl font-bold text-slate-100 mb-2">${event.title}</h3>
                <p class="text-slate-300 text-sm leading-relaxed">${event.description}</p>
            </div>
        `;
        
        container.appendChild(block);
    });
}