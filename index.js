'use strict';
/**
 * Typhoon Tracker Philippines — app.js
 * Static version: all data fetched client-side.
 * AI chat powered by Groq API (llama-3.3-70b-versatile).
 * No PHP required.
 */

/* ══════════════════════════════════════════════════
   CONFIG
══════════════════════════════════════════════════ */
const CONFIG = {
    GROQ_API_KEY: '',
    GROQ_MODEL: 'llama-3.3-70b-versatile',
    GROQ_ENDPOINT: 'https://api.groq.com/openai/v1/chat/completions',
    OPEN_METEO: 'https://api.open-meteo.com/v1/forecast',
    GDACS_API: 'https://www.gdacs.org/gdacsapi/api/events/geteventlist/SEARCH?eventtype=TC&alertlevel=Orange;Red',
};

/* ══════════════════════════════════════════════════
   STATE
══════════════════════════════════════════════════ */
const APP = {
    weatherData: null,
    typhoonData: [],
    forecastDays: [],
    userLocation: 'Philippines',
    userLat: 7.0800,
    userLon: 125.6200,
    map: null,
    typhoonLayer: null,
    typhoonMarkers: [],
    userMarker: null,
    chatLocationMarker: null,
    chatHistory: [],   // { role, content }
    mlHistory: [],
};

/* ══════════════════════════════════════════════════
   PHILIPPINES LOCATION MAP  (for chat → map fly-to)
══════════════════════════════════════════════════ */
const PH_LOCATIONS = {
    'quezon city': [14.6760, 121.0437], 'manila': [14.5995, 120.9842],
    'makati': [14.5547, 121.0244], 'taguig': [14.5176, 121.0509],
    'pasig': [14.5764, 121.0851], 'marikina': [14.6507, 121.1029],
    'mandaluyong': [14.5794, 121.0359], 'pasay': [14.5378, 121.0014],
    'caloocan': [14.7500, 120.9822], 'las pinas': [14.4453, 120.9936],
    'las piñas': [14.4453, 120.9936], 'paranaque': [14.4793, 121.0198],
    'parañaque': [14.4793, 121.0198], 'muntinlupa': [14.4126, 121.0414],
    'valenzuela': [14.7011, 120.9830], 'malabon': [14.6625, 120.9570],
    'navotas': [14.6667, 120.9417], 'pateros': [14.5456, 121.0681],
    'san juan': [14.6000, 121.0333],
    'baguio': [16.4023, 120.5960], 'cebu city': [10.3157, 123.8854],
    'cebu': [10.3157, 123.8854], 'davao city': [7.0700, 125.6120],
    'davao': [7.0700, 125.6120], 'zamboanga city': [6.9214, 122.0790],
    'zamboanga': [6.9214, 122.0790], 'cagayan de oro': [8.4542, 124.6319],
    'general santos': [6.1164, 125.1716], 'gensan': [6.1164, 125.1716],
    'iloilo city': [10.6969, 122.5644], 'iloilo': [10.7202, 122.5621],
    'bacolod': [10.6407, 122.9740], 'tacloban': [11.2543, 125.0000],
    'butuan': [8.9475, 125.5406], 'iligan': [8.2280, 124.2452],
    'tagum': [7.4478, 125.8076], 'digos': [6.7497, 125.3571],
    'dumaguete': [9.3068, 123.3054], 'tagbilaran': [9.6500, 123.8500],
    'legazpi': [13.1391, 123.7438], 'naga': [13.6192, 123.1814],
    'cotabato city': [7.2047, 124.2310], 'pagadian': [7.8276, 123.4370],
    'surigao': [9.7806, 125.4964], 'bislig': [8.2000, 126.3167],
    'batangas': [13.7565, 121.0583], 'lucena': [13.9373, 121.6170],
    'san pablo': [14.0683, 121.3230], 'antipolo': [14.5865, 121.1760],
    'cabanatuan': [15.4862, 120.9713], 'san jose': [15.7944, 121.0947],
    'olongapo': [14.8291, 120.2822], 'angeles': [15.1450, 120.5887],
    'san fernando pampanga': [15.0285, 120.6898],
    'dagupan': [16.0430, 120.3330], 'san fernando la union': [16.6159, 120.3209],
    'laoag': [18.1980, 120.5937], 'vigan': [17.5747, 120.3870],
    'tuguegarao': [17.6132, 121.7270], 'ilagan': [17.1486, 121.8879],
    'cauayan': [16.9228, 121.7724], 'santiago': [16.6879, 121.5497],
    'leyte': [10.8620, 124.8811], 'samar': [11.7534, 125.1106],
    'bohol': [9.8500, 124.1435], 'palawan': [9.8349, 118.7384],
    'mindoro': [12.8797, 121.0000], 'marinduque': [13.4769, 121.9320],
    'romblon': [12.5778, 122.2694], 'masbate': [12.3697, 123.6197],
    'sorsogon': [12.9433, 124.0000], 'albay': [13.1787, 123.5281],
    'camarines sur': [13.6252, 123.1839], 'camarines norte': [14.1389, 122.7632],
    'catanduanes': [13.7089, 124.2421], 'quezon province': [14.0313, 122.1109],
    'aurora': [15.9784, 121.6323], 'isabela': [16.9754, 121.8107],
    'cagayan': [17.6132, 121.7270], 'nueva vizcaya': [16.3301, 121.1711],
    'nueva ecija': [15.5784, 121.1112], 'bulacan': [14.7942, 120.8800],
    'pampanga': [15.0794, 120.6200], 'tarlac': [15.4755, 120.5960],
    'zambales': [15.5082, 120.0697], 'bataan': [14.6418, 120.4818],
    'laguna': [14.1407, 121.4690], 'cavite': [14.4791, 120.8970],
    'rizal': [14.6042, 121.3084], 'pangasinan': [15.8949, 120.2863],
    'benguet': [16.5607, 120.8018], 'ifugao': [16.8303, 121.1710],
    'ilocos norte': [18.1647, 120.7116], 'ilocos sur': [17.5755, 120.3869],
    'la union': [16.6159, 120.3209], 'negros occidental': [10.2926, 123.0249],
    'negros oriental': [9.6168, 123.0108], 'capiz': [11.5500, 122.7500],
    'aklan': [11.8166, 122.0942], 'antique': [11.3683, 122.0698],
    'guimaras': [10.5982, 122.6277], 'eastern samar': [11.6500, 125.4167],
    'southern leyte': [10.3365, 125.1720], 'biliran': [11.5833, 124.4667],
    'north cotabato': [7.1347, 124.8510], 'south cotabato': [6.2969, 124.8420],
    'sultan kudarat': [6.5069, 124.4168], 'sarangani': [5.9272, 124.9940],
    'maguindanao': [6.9423, 124.4175], 'lanao del norte': [8.0730, 124.2873],
    'lanao del sur': [7.8232, 124.4198], 'bukidnon': [8.0515, 125.0985],
    'misamis oriental': [8.5000, 124.6000], 'misamis occidental': [8.3373, 123.7071],
    'agusan del norte': [8.9456, 125.5317], 'agusan del sur': [8.1635, 126.0135],
    'surigao del norte': [9.7177, 125.5950], 'surigao del sur': [8.7512, 126.1378],
    'davao del norte': [7.5619, 125.6549], 'davao del sur': [6.7656, 125.3284],
    'davao oriental': [7.3172, 126.5420], 'compostela valley': [7.6717, 126.0765],
    'zamboanga del norte': [8.1521, 123.2650], 'zamboanga del sur': [7.8383, 123.2966],
};

function extractLocationFromText(text) {
    const lower = text.toLowerCase();
    const keys = Object.keys(PH_LOCATIONS).sort((a, b) => b.length - a.length);
    let best = null, bestLen = 0;
    for (const key of keys) {
        const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const re = new RegExp('(?:^|[\\s,.()/])' + escaped + '(?=$|[\\s,.()/])', 'i');
        if (re.test(lower) && key.length > bestLen) {
            best = { name: key, coords: PH_LOCATIONS[key] };
            bestLen = key.length;
        }
    }
    return best;
}

function flyMapToLocation(name, coords) {
    if (!APP.map) return;
    const [lat, lon] = coords;
    const displayName = name.replace(/\b\w/g, c => c.toUpperCase());
    APP.map.flyTo([lat, lon], 9, { animate: true, duration: 1.5 });
    if (APP.chatLocationMarker) { APP.map.removeLayer(APP.chatLocationMarker); APP.chatLocationMarker = null; }
    const icon = L.divIcon({
        html: `<div style="background:linear-gradient(135deg,#6366f1,#4f46e5);color:#fff;border-radius:10px;padding:5px 10px;font-family:'Sora',sans-serif;font-size:11px;font-weight:700;box-shadow:0 4px 14px rgba(99,102,241,.5);white-space:nowrap;border:2px solid #fff;display:flex;align-items:center;gap:5px"><i class="fas fa-comment-dots" style="font-size:10px"></i>${displayName}</div>`,
        className: '', iconAnchor: [0, 0]
    });
    APP.chatLocationMarker = L.marker([lat, lon], { icon }).addTo(APP.map)
        .bindPopup(`<strong>${displayName}</strong><br><span style="font-size:11px;color:#64748b">Mentioned in chat</span>`).openPopup();
    setTimeout(() => {
        if (APP.chatLocationMarker) { APP.map.removeLayer(APP.chatLocationMarker); APP.chatLocationMarker = null; }
    }, 10000);
    const mapEl = document.getElementById('map');
    if (mapEl) mapEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

/* ══════════════════════════════════════════════════
   DATETIME
══════════════════════════════════════════════════ */
function updateDateTime() {
    const el = document.getElementById('currentDateTime');
    if (!el) return;
    const now = new Date();
    el.textContent =
        now.toLocaleDateString('en-PH', { weekday: 'short', month: 'short', day: 'numeric' }) +
        ' · ' + now.toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
}

/* ══════════════════════════════════════════════════
   MAP INIT
══════════════════════════════════════════════════ */
function initMap() {
    APP.map = L.map('map', { scrollWheelZoom: true }).setView([15.0, 122.0], 5);

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '© OpenStreetMap © CARTO',
        subdomains: 'abcd', maxZoom: 18,
    }).addTo(APP.map);

    // PAR boundary
    L.polyline([[25, 115], [25, 135], [5, 135], [5, 115], [25, 115]], {
        color: '#00d4ff', weight: 1.5, dashArray: '8,6', opacity: 0.7,
    }).addTo(APP.map);

    L.marker([25.6, 115], {
        icon: L.divIcon({
            html: `<div style="color:#00d4ff;font-family:'DM Mono',monospace;font-size:9px;font-weight:600;letter-spacing:1.4px;text-transform:uppercase;opacity:.65;white-space:nowrap;text-shadow:0 1px 4px rgba(0,0,0,.9);pointer-events:none">▸ Philippine Area of Responsibility (PAR)</div>`,
            className: '', iconAnchor: [-4, 0],
        }),
        interactive: false,
    }).addTo(APP.map);

    APP.typhoonLayer = L.layerGroup().addTo(APP.map);
}

/* ══════════════════════════════════════════════════
   MAP MARKERS
══════════════════════════════════════════════════ */
function updateMapMarkers() {
    if (!APP.map) return;

    // User marker
    if (APP.userMarker) APP.map.removeLayer(APP.userMarker);
    const userIcon = L.divIcon({
        html: `<div style="width:12px;height:12px;border-radius:50%;background:#e11d48;border:2.5px solid #fff;box-shadow:0 0 0 4px rgba(225,29,72,.25),0 2px 8px rgba(225,29,72,.5)"></div>`,
        className: '', iconAnchor: [6, 6],
    });
    APP.userMarker = L.marker([APP.userLat, APP.userLon], { icon: userIcon, zIndexOffset: 1000 })
        .addTo(APP.map)
        .bindPopup(`<strong>📍 Your Location</strong><br><span style="font-size:11px;color:#64748b">${APP.userLocation}</span><br><span style="font-size:10px;font-family:'DM Mono',monospace">${APP.userLat.toFixed(4)}°N, ${APP.userLon.toFixed(4)}°E</span>`);

    if (APP.typhoonLayer) APP.typhoonLayer.clearLayers();
    APP.typhoonMarkers = [];

    if (!APP.typhoonData.length) return;

    APP.typhoonData.forEach(t => {
        const dist = parseFloat(t.distance);
        const wind = parseFloat(t.windSpeed);

        let tLat, tLon;
        if (t.lat != null && t.lon != null && !isNaN(parseFloat(t.lat))) {
            tLat = parseFloat(t.lat); tLon = parseFloat(t.lon);
        } else {
            if (t._bearing === undefined) t._bearing = Math.random() * 360;
            const rad = t._bearing * Math.PI / 180;
            tLat = APP.userLat + (dist / 111) * Math.cos(rad);
            tLon = APP.userLon + (dist / (111 * Math.cos(APP.userLat * Math.PI / 180))) * Math.sin(rad);
        }

        const isSuper = wind >= 185, isTyphoon = wind >= 118, isStorm = wind >= 62;
        const color = isSuper ? '#ff3860' : isTyphoon ? '#f97316' : isStorm ? '#f59e0b' : '#60a5fa';
        const glow = isSuper ? 'rgba(255,56,96,.5)' : isTyphoon ? 'rgba(249,115,22,.45)' : isStorm ? 'rgba(245,158,11,.4)' : 'rgba(96,165,250,.35)';
        const sz = isSuper ? 38 : isTyphoon ? 32 : isStorm ? 26 : 20;
        const label = isSuper ? 'SUPER TYPHOON' : isTyphoon ? 'TYPHOON' : isStorm ? 'TROPICAL STORM' : 'TROPICAL DEPRESSION';
        const inPAR = tLat >= 5 && tLat <= 25 && tLon >= 115 && tLon <= 135;
        const parTag = inPAR
            ? `<span style="color:#ef4444;font-size:9px;font-weight:700">⚠ INSIDE PAR</span>`
            : `<span style="color:#94a3b8;font-size:9px">Outside PAR</span>`;

        const tIcon = L.divIcon({
            html: `<div style="width:${sz}px;height:${sz}px;border-radius:50%;background:radial-gradient(circle at 38% 38%,${color}cc,${color}44);border:2px solid ${color};box-shadow:0 0 0 4px ${glow},0 0 18px ${glow};display:flex;align-items:center;justify-content:center;animation:tt-spin 4s linear infinite;cursor:pointer"><div style="width:${Math.round(sz * .32)}px;height:${Math.round(sz * .32)}px;border-radius:50%;background:#fff;opacity:.85"></div></div>`,
            className: '', iconAnchor: [sz / 2, sz / 2],
        });

        const marker = L.marker([tLat, tLon], { icon: tIcon, zIndexOffset: 900 })
            .bindPopup(`<div style="font-family:'Sora',sans-serif;min-width:200px">
                <div style="font-size:13px;font-weight:800;color:#0f172a;margin-bottom:6px">🌀 ${t.name}</div>
                <div style="display:inline-block;padding:2px 8px;border-radius:20px;background:${color}22;border:1px solid ${color}66;color:${color};font-size:10px;font-weight:700;margin-bottom:8px">${label}</div>
                <div style="margin-bottom:5px">${parTag}</div>
                <div style="font-size:11px;color:#475569;display:flex;flex-direction:column;gap:3px">
                    <div>💨 <strong>${wind} km/h</strong> winds</div>
                    <div>📍 <strong>${dist} km</strong> from you</div>
                    <div>🗺️ <strong>${tLat.toFixed(2)}°N, ${tLon.toFixed(2)}°E</strong></div>
                    ${t.direction ? `<div>🧭 Moving: <strong>${t.direction}</strong></div>` : ''}
                    ${t.pressure ? `<div>🌡️ <strong>${t.pressure} hPa</strong></div>` : ''}
                </div>
                <div style="margin-top:6px;padding-top:5px;border-top:1px solid #e2e8f0;font-size:10px;color:#94a3b8">Source: ${t.source || 'GDACS/JTWC'}</div>
            </div>`);

        APP.typhoonLayer.addLayer(marker);
        APP.typhoonMarkers.push(marker);

        // Past track
        if (t.track && t.track.length > 1) {
            APP.typhoonLayer.addLayer(L.polyline(t.track.map(p => [p.lat, p.lon]), { color, weight: 2.5, opacity: 0.85 }));
            t.track.forEach((pt, idx) => {
                if (idx === t.track.length - 1) return;
                const s = 7;
                APP.typhoonLayer.addLayer(L.marker([pt.lat, pt.lon], {
                    icon: L.divIcon({ html: `<div style="width:${s}px;height:${s}px;border-radius:50%;background:${color};opacity:${(0.3 + (idx / t.track.length) * 0.5).toFixed(2)};border:1px solid ${color}88"></div>`, className: '', iconAnchor: [s / 2, s / 2] }),
                    interactive: false,
                }));
            });
        }

        // Forecast track + cone
        if (t.forecast && t.forecast.length > 0) {
            APP.typhoonLayer.addLayer(L.polyline([[tLat, tLon], ...t.forecast.map(p => [p.lat, p.lon])], { color, weight: 2, opacity: .55, dashArray: '6,5' }));
            if (t.forecast.length >= 2) {
                const cone = buildConePolygon([{ lat: tLat, lon: tLon }, ...t.forecast]);
                if (cone.length > 2) APP.typhoonLayer.addLayer(L.polygon(cone, { color, fillColor: color, fillOpacity: .08, weight: 0, interactive: false }));
            }
            t.forecast.forEach((pt, idx) => {
                const hrs = (idx + 1) * 24;
                APP.typhoonLayer.addLayer(L.marker([pt.lat, pt.lon], {
                    icon: L.divIcon({
                        html: `<div style="display:flex;flex-direction:column;align-items:center;pointer-events:none"><div style="width:9px;height:9px;border-radius:50%;background:transparent;border:2px solid ${color};opacity:.7"></div><div style="font-size:8px;font-weight:700;color:${color};font-family:'DM Mono',monospace;margin-top:1px;text-shadow:0 1px 3px rgba(0,0,0,.9);white-space:nowrap">+${hrs}h</div></div>`,
                        className: '', iconAnchor: [4, 4]
                    }),
                    interactive: false,
                }));
            });
        }

        // Wind radius circle
        const wRad = wind >= 185 ? 250 : wind >= 118 ? 180 : wind >= 88 ? 120 : wind >= 62 ? 80 : 50;
        APP.typhoonLayer.addLayer(L.circle([tLat, tLon], { radius: wRad * 1000, color, fillColor: color, fillOpacity: .04, weight: 1, dashArray: '3,4', opacity: .45, interactive: false }));

        // Line from user when close
        if (dist < 800) APP.typhoonLayer.addLayer(L.polyline([[APP.userLat, APP.userLon], [tLat, tLon]], { color, weight: 1, opacity: .2, dashArray: '4,7' }));
    });

    // Fit bounds
    try {
        const pts = [[APP.userLat, APP.userLon], ...APP.typhoonData.filter(t => t.lat != null && !isNaN(t.lat)).map(t => [parseFloat(t.lat), parseFloat(t.lon)])];
        if (pts.length > 1) APP.map.fitBounds(L.latLngBounds(pts), { padding: [60, 60], maxZoom: 7 });
    } catch (e) { }
}

function buildConePolygon(points) {
    if (points.length < 2) return [];
    const L2 = [], R = [];
    points.forEach((pt, i) => {
        const spread = (40 + i * 35) / 111;
        const next = points[Math.min(i + 1, points.length - 1)];
        const angle = Math.atan2(next.lon - pt.lon, next.lat - pt.lat);
        L2.push([pt.lat + Math.cos(angle) * spread, pt.lon - Math.sin(angle) * spread]);
        R.push([pt.lat - Math.cos(angle) * spread, pt.lon + Math.sin(angle) * spread]);
    });
    return [...L2, ...R.reverse()];
}

/* ══════════════════════════════════════════════════
   WEATHER FETCH  (Open-Meteo)
══════════════════════════════════════════════════ */
async function fetchWeather(lat, lon) {
    ['windSpeed', 'temperature', 'pressure', 'humidity'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.innerHTML = '<span style="font-size:12px;color:var(--muted)">…</span>';
    });
    document.getElementById('lastUpdate').textContent = 'Fetching…';

    try {
        const params = new URLSearchParams({
            latitude: lat, longitude: lon,
            current: 'temperature_2m,relative_humidity_2m,wind_speed_10m,surface_pressure,weather_code',
            daily: 'temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,wind_speed_10m_max',
            forecast_days: 7, timezone: 'Asia/Manila',
        });
        const res = await fetch(CONFIG.OPEN_METEO + '?' + params, { signal: AbortSignal.timeout(12000) });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();
        if (!data.current) throw new Error('No current data');

        const c = data.current;
        APP.weatherData = {
            temperature: Math.round((c.temperature_2m ?? 28) * 10) / 10,
            humidity: Math.round(c.relative_humidity_2m ?? 75),
            windSpeed: Math.round(c.wind_speed_10m ?? 0),
            pressure: Math.round(c.surface_pressure ?? 1013),
        };
        APP.mlHistory.push({ ...APP.weatherData, ts: Date.now() });
        if (APP.mlHistory.length > 20) APP.mlHistory.shift();
        updateWeatherDisplay(APP.weatherData);
        runMLEngine(APP.weatherData);

        const d = data.daily || {};
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        APP.forecastDays = (d.time || []).map((dateStr, i) => {
            const dt = new Date(dateStr + 'T00:00:00');
            return {
                dayName: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : days[dt.getDay()],
                date: dt.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' }),
                maxTemp: Math.round(d.temperature_2m_max?.[i] ?? 32),
                minTemp: Math.round(d.temperature_2m_min?.[i] ?? 25),
                precipProb: d.precipitation_probability_max?.[i] ?? 0,
                precip: Math.round((d.precipitation_sum?.[i] ?? 0) * 10) / 10,
                windSpeed: Math.round(d.wind_speed_10m_max?.[i] ?? 0),
                pressure: APP.weatherData.pressure,
                humidity: APP.weatherData.humidity,
            };
        });
        renderForecast(APP.forecastDays);
    } catch (e) {
        console.error('Weather fetch error:', e.message);
        document.getElementById('lastUpdate').textContent = 'Error — retrying…';
        setTimeout(() => fetchWeather(lat, lon), 15000);
    }
}

/* ══════════════════════════════════════════════════
   TYPHOON FETCH  (GDACS → JTWC fallback)
══════════════════════════════════════════════════ */
function renderTyphoonSkeleton() {
    document.getElementById('typhoonList').innerHTML = `
        <div class="tt-skeleton-list">
            ${[0, 1, 2].map((_, i) => `
            <div class="tt-skeleton-item" style="animation-delay:${i * 0.12}s">
                <div class="tt-skeleton-stripe"></div>
                <div class="tt-skeleton-body">
                    <div class="tt-skeleton-row">
                        <div class="tt-skeleton-block tt-skeleton-block--name"></div>
                        <div class="tt-skeleton-block tt-skeleton-block--badge"></div>
                    </div>
                    <div class="tt-skeleton-row">
                        <div class="tt-skeleton-block tt-skeleton-block--meta"></div>
                        <div class="tt-skeleton-block tt-skeleton-block--meta"></div>
                    </div>
                </div>
            </div>`).join('')}
        </div>`;
}

async function fetchTyphoons() {
    const btn = document.getElementById('refreshBtn');
    if (btn) btn.classList.add('tt-refresh-btn--spinning');
    renderTyphoonSkeleton();

    const minDelay = new Promise(r => setTimeout(r, 1800));
    let storms = [];

    try {
        const url = `${CONFIG.GDACS_API}&fromDate=${fmtDate(-7)}&toDate=${fmtDate(1)}`;
        const res = await fetch(url, { signal: AbortSignal.timeout(12000) });
        if (res.ok) {
            const json = await res.json();
            (json.features || []).forEach(f => {
                const p = f.properties || {};
                const [lon, lat] = f.geometry?.coordinates || [];
                if (typeof lon !== 'number' || lon < 95 || lon > 185) return;
                if (typeof lat !== 'number' || lat < -5 || lat > 45) return;
                const windKts = parseFloat(p.maxwind || p.wind_max || 0);
                const windKmh = windKts > 0 ? Math.round(windKts * 1.852) : parseInt(p.windspeed || 0);
                storms.push({
                    name: ((p.name || p.eventname || 'UNNAMED') + '').toUpperCase(),
                    windSpeed: windKmh,
                    lat: parseFloat(lat),
                    lon: parseFloat(lon),
                    distance: Math.round(haversineKm(APP.userLat, APP.userLon, lat, lon)),
                    source: 'GDACS',
                });
            });
        }
    } catch (e) { console.warn('GDACS fetch failed:', e.message); }

    // JTWC fallback if GDACS returned nothing
    if (!storms.length) {
        try {
            const jStorms = await fetchFromJTWC();
            if (jStorms && jStorms.length) storms = jStorms;
        } catch (e) { }
    }

    await minDelay;

    APP.typhoonData = storms;
    renderTyphoonList(storms);
    updateMapMarkers();
    if (btn) btn.classList.remove('tt-refresh-btn--spinning');

    const lu = document.getElementById('lastUpdate');
    if (lu && APP.weatherData)
        lu.textContent = 'Updated ' + new Date().toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' });
}

async function fetchFromJTWC() {
    try {
        const res = await fetch('https://www.nhc.noaa.gov/productfeeds/jtwc_atcf.xml', { signal: AbortSignal.timeout(8000) });
        if (!res.ok) return null;
        const text = await res.text();
        const parser = new DOMParser();
        const xml = parser.parseFromString(text, 'text/xml');
        const items = xml.querySelectorAll('item');
        if (!items.length) return [];
        const storms = [];
        items.forEach(item => {
            const title = item.querySelector('title')?.textContent || '';
            const desc = item.querySelector('description')?.textContent || '';
            if (!title.match(/\bW\b|\bWP\b/i) && !desc.toLowerCase().includes('western pacific') && !desc.toLowerCase().includes('philippine')) return;
            const cM = desc.match(/(\d+\.?\d*)\s*[°\s]*([NS])[\s,\/]+(\d+\.?\d*)\s*[°\s]*([EW])/i);
            let tLat = null, tLon = null;
            if (cM) {
                tLat = parseFloat(cM[1]); if (cM[2].toUpperCase() === 'S') tLat = -tLat;
                tLon = parseFloat(cM[3]); if (cM[4].toUpperCase() === 'W') tLon = -tLon;
            }
            const wM = desc.match(/(\d+)\s*kt/i);
            const pM = desc.match(/(\d{3,4})\s*(?:mb|hpa)/i);
            storms.push({
                name: title.replace(/^(Tropical\s+)?(Cyclone|Typhoon|Storm|Depression)\s*/i, '').trim() || 'UNNAMED',
                windSpeed: wM ? Math.round(parseInt(wM[1]) * 1.852) : 0,
                lat: tLat, lon: tLon,
                distance: (tLat !== null && tLon !== null) ? Math.round(haversineKm(APP.userLat, APP.userLon, tLat, tLon)) : 9999,
                direction: extractDirection(desc),
                pressure: pM ? parseInt(pM[1]) : null,
                source: 'JTWC',
            });
        });
        return storms;
    } catch (e) { return null; }
}

function extractDirection(desc) {
    const m = desc.match(/moving\s+(?:toward\s+the\s+)?([A-Z]+(?:EAST|WEST|NORTH|SOUTH|NE|NW|SE|SW)?)/i);
    return m ? m[1].toUpperCase().slice(0, 2) : null;
}

/* ══════════════════════════════════════════════════
   TYPHOON LIST RENDER
══════════════════════════════════════════════════ */
function renderTyphoonList(typhoons) {
    const el = document.getElementById('typhoonList');
    if (!typhoons || !typhoons.length) {
        el.innerHTML = `
            <div class="tt-allclear" id="allClearState">
                <div class="tt-allclear__ring-wrap">
                    <div class="tt-allclear__ring"></div>
                    <div class="tt-allclear__ring"></div>
                    <div class="tt-allclear__ring"></div>
                    <div class="tt-allclear__icon-circle"><i class="fas fa-check-circle"></i></div>
                </div>
                <div class="tt-allclear__title">All Clear</div>
                <div class="tt-allclear__desc">No active typhoons detected in the Philippine Area of Responsibility.</div>
                <span class="tt-badge tt-badge--success"><i class="fas fa-shield-alt" style="margin-right:4px"></i>PAR is safe</span>
            </div>`;
        requestAnimationFrame(() => requestAnimationFrame(() => {
            document.getElementById('allClearState')?.classList.add('tt-allclear--visible');
        }));
        return;
    }
    el.innerHTML = typhoons.map(t => {
        const d = parseFloat(t.distance);
        const lvl = d < 300 ? 'danger' : d < 600 ? 'warning' : 'info';
        const badge = d < 300
            ? `<span class="tt-badge tt-badge--danger tt-badge--pulse"><i class="fas fa-exclamation-triangle"></i> Immediate Danger</span>`
            : d < 600
                ? `<span class="tt-badge tt-badge--warning"><i class="fas fa-exclamation-circle"></i> High Alert</span>`
                : `<span class="tt-badge tt-badge--info"><i class="fas fa-eye"></i> Monitoring</span>`;
        const inPAR = t.lat != null && t.lat >= 5 && t.lat <= 25 && t.lon >= 115 && t.lon <= 135;
        const parTag = inPAR
            ? `<span class="tt-badge tt-badge--danger" style="margin-left:4px">IN PAR</span>`
            : `<span class="tt-badge tt-badge--muted" style="margin-left:4px">Outside PAR</span>`;
        return `<div class="tt-typhoon-item tt-typhoon-item--${lvl}">
            <div class="tt-typhoon-item__stripe"></div>
            <div class="tt-typhoon-item__body">
                <div class="tt-typhoon-item__top">
                    <span class="tt-typhoon-item__name"><i class="fas fa-wind" style="margin-right:5px;opacity:.6"></i>${t.name}</span>${badge}
                </div>
                <div class="tt-typhoon-item__meta">
                    <span><i class="fas fa-tachometer-alt" style="margin-right:2px"></i>${t.windSpeed} km/h</span>
                    <span><i class="fas fa-map-marker-alt" style="margin-right:2px"></i>${t.distance} km away</span>
                    ${t.direction ? `<span><i class="fas fa-compass" style="margin-right:2px"></i>${t.direction}</span>` : ''}
                    ${parTag}
                    <span style="color:var(--muted);font-size:9px">${t.source || 'GDACS'}</span>
                </div>
            </div>
        </div>`;
    }).join('');
}

/* ══════════════════════════════════════════════════
   WEATHER DISPLAY
══════════════════════════════════════════════════ */
function updateWeatherDisplay(data) {
    const wind = parseFloat(data.windSpeed), temp = parseFloat(data.temperature),
        pres = parseFloat(data.pressure), hum = parseFloat(data.humidity);

    document.getElementById('windSpeed').innerHTML = `${wind}<span class="tt-wc__unit">km/h</span>`;
    document.getElementById('temperature').innerHTML = `${temp}<span class="tt-wc__unit">°C</span>`;
    document.getElementById('pressure').innerHTML = `${pres}<span class="tt-wc__unit">hPa</span>`;
    document.getElementById('humidity').innerHTML = `${hum}<span class="tt-wc__unit">%</span>`;

    const setStatus = (id, text, bg, color) => {
        const el = document.getElementById(id);
        el.textContent = text;
        el.style.cssText = `background:${bg};color:${color};border-radius:6px;padding:2px 7px;`;
    };
    if (wind > 118) setStatus('windStatus', 'Signal #4+', '#fee2e2', '#7f1d1d');
    else if (wind > 88) setStatus('windStatus', 'Signal #3', '#fef3c7', '#92400e');
    else if (wind > 62) setStatus('windStatus', 'Signal #2', '#dbeafe', '#1e40af');
    else if (wind > 39) setStatus('windStatus', 'Signal #1', '#d1fae5', '#065f46');
    else setStatus('windStatus', 'Normal', 'transparent', '#64748b');

    if (temp >= 36) setStatus('tempStatus', 'Dangerously Hot', '#fee2e2', '#7f1d1d');
    else if (temp >= 32) setStatus('tempStatus', 'Very Hot', '#fef3c7', '#92400e');
    else if (temp >= 28) setStatus('tempStatus', 'Warm', '#d1fae5', '#065f46');
    else setStatus('tempStatus', 'Comfortable', 'transparent', '#64748b');

    if (pres < 1005) setStatus('pressureStatus', 'Critical Low', '#fee2e2', '#7f1d1d');
    else if (pres < 1009) setStatus('pressureStatus', 'Low', '#fef3c7', '#92400e');
    else setStatus('pressureStatus', 'Normal', 'transparent', '#64748b');

    if (hum >= 95) setStatus('humidityStatus', 'Critical', '#fee2e2', '#7f1d1d');
    else if (hum >= 90) setStatus('humidityStatus', 'Very High', '#fef3c7', '#92400e');
    else if (hum >= 80) setStatus('humidityStatus', 'High', '#dbeafe', '#1e40af');
    else setStatus('humidityStatus', 'Comfortable', 'transparent', '#64748b');

    document.getElementById('lastUpdate').textContent =
        'Updated ' + new Date().toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' });
}

/* ══════════════════════════════════════════════════
   FORECAST RENDER
══════════════════════════════════════════════════ */
function renderForecast(days) {
    const el = document.getElementById('forecastDays');
    if (!days || !days.length) {
        el.innerHTML = '<div class="tt-empty"><i class="fas fa-cloud"></i><p>Forecast unavailable</p></div>';
        return;
    }
    el.innerHTML = days.map((d, i) => {
        const ico = d.precipProb > 70 ? '🌧️' : d.precipProb > 40 ? '⛅' : '☀️';
        return `<div class="tt-fc-day" onclick="openForecastModal(${i})" style="animation-delay:${i * .05}s">
            <div class="tt-fc-day__name">${d.dayName}</div>
            <div class="tt-fc-day__icon">${ico}</div>
            <div class="tt-fc-day__temps">${d.minTemp}° / ${d.maxTemp}°C</div>
            <div class="tt-fc-day__rain"><i class="fas fa-tint" style="margin-right:2px"></i>${d.precipProb}%</div>
        </div>`;
    }).join('');
}

/* ══════════════════════════════════════════════════
   ML ENGINE
══════════════════════════════════════════════════ */
function runMLEngine(weather) {
    const w = parseFloat(weather.windSpeed), h = parseFloat(weather.humidity),
        p = parseFloat(weather.pressure), t = parseFloat(weather.temperature),
        hist = APP.mlHistory;
    const deficit = Math.max(0, 1013 - p);

    const rainProb = Math.min(100, Math.max(0, Math.round(-20 + (h * .72) + (deficit * 1.8) + (w * .25) + (t > 30 ? 5 : 0))));
    const rainConf = Math.min(98, 70 + h * .1 + deficit * .5);

    let floodRisk = 0;
    if (h >= 95 && p < 1005 && w > 40) floodRisk = 90;
    else if (h >= 90 && p < 1008 && w > 30) floodRisk = 65;
    else if (h >= 85 && p < 1010) floodRisk = 40;
    else if (h >= 80 || p < 1012) floodRisk = 20;
    else floodRisk = 5;
    APP.typhoonData.forEach(ty => {
        const d = parseFloat(ty.distance);
        if (d < 200) floodRisk = Math.min(100, floodRisk + 25);
        else if (d < 400) floodRisk = Math.min(100, floodRisk + 12);
    });
    const floodConf = 80 + (hist.length > 5 ? 8 : 0);

    const sigmoid = x => 1 / (1 + Math.exp(-x));
    const typhoonScore = sigmoid(-6 + (deficit * .08) + (w * .04) + (h > 90 ? 1.5 : 0) + (APP.typhoonData.length * 1.8) + (APP.typhoonData.some(ty => ty.distance < 300) ? 2.5 : 0));
    const typhoonLikelihood = Math.round(typhoonScore * 100);
    const typhoonConf = Math.min(95, 60 + hist.length * 1.5);

    let windForecast = w;
    if (hist.length >= 3) {
        const recent = hist.slice(-3).map(r => r.windSpeed);
        const avg = recent.reduce((a, b) => a + b, 0) / recent.length;
        const trend = recent[recent.length - 1] - recent[0];
        windForecast = Math.round(Math.max(0, avg + trend * .3));
    }
    const windConf = Math.min(92, 55 + hist.length * 2);

    const severity = Math.min(10, Math.round((w / 30) + (deficit / 8) + (h / 20) + (APP.typhoonData.length > 0 ? 1.5 : 0) + (APP.typhoonData.some(ty => ty.distance < 300) ? 2 : 0)));

    let pressureTrend = 0;
    if (hist.length >= 2) pressureTrend = Math.round((p - hist[hist.length - 2].pressure) * 10) / 10;

    setMLCard('mlRainProb', rainProb, 'mlRainBar', rainProb, 'mlRainLabel', rainProb >= 70 ? 'High — expect rain' : rainProb >= 40 ? 'Moderate chance' : 'Low probability');
    setMLCard('mlFloodRisk', floodRisk, 'mlFloodBar', floodRisk, 'mlFloodLabel', floodRisk >= 70 ? 'HIGH — flood risk' : floodRisk >= 40 ? 'Moderate risk' : 'Low risk');
    setMLCard('mlSeverity', severity, 'mlSeverityBar', severity * 10, 'mlSeverityLabel', severity >= 7 ? 'Severe' : severity >= 4 ? 'Moderate' : 'Low');
    setMLCard('mlWindForecast', windForecast, 'mlWindBar', Math.min(100, windForecast), 'mlWindLabel', '6-hour prediction');

    document.getElementById('mlPressureTrend').textContent = (pressureTrend >= 0 ? '+' : '') + pressureTrend;
    document.getElementById('mlPressureLabel').textContent = pressureTrend < -1 ? 'Falling — storm risk' : pressureTrend > 1 ? 'Rising — clearing' : 'Stable';
    animateBar('mlPressureBar', Math.min(100, Math.abs(pressureTrend) * 20));

    setMLCard('mlTyphoonLikelihood', typhoonLikelihood, 'mlTyphoonBar', typhoonLikelihood, 'mlTyphoonLabel', typhoonLikelihood >= 60 ? 'High — monitor PAGASA' : typhoonLikelihood >= 30 ? 'Moderate' : 'Low likelihood');

    setTimeout(() => {
        setConfBar('confRain', Math.round(rainConf), 'confRainVal');
        setConfBar('confFlood', Math.round(floodConf), 'confFloodVal');
        setConfBar('confTyphoon', Math.round(typhoonConf), 'confTyphoonVal');
        setConfBar('confWind', Math.round(windConf), 'confWindVal');
    }, 200);

    const alertBox = document.getElementById('mlAlertBox');
    alertBox.style.display = 'flex';
    if (floodRisk >= 70 || typhoonLikelihood >= 65) {
        alertBox.className = 'ml-alert ml-alert--danger';
        document.getElementById('mlAlertTitle').textContent = '🚨 High-Risk Conditions Detected';
        document.getElementById('mlAlertText').textContent = `ML models indicate ${floodRisk >= 70 ? 'HIGH flood risk (' + floodRisk + '%)' : ''}${floodRisk >= 70 && typhoonLikelihood >= 65 ? ' and ' : ''}${typhoonLikelihood >= 65 ? 'elevated typhoon likelihood (' + typhoonLikelihood + '%)' : ''} in your area. Monitor PAGASA and prepare emergency kit.`;
    } else if (rainProb >= 60 || severity >= 5) {
        alertBox.className = 'ml-alert ml-alert--warning';
        document.getElementById('mlAlertTitle').textContent = '⚠️ Elevated Weather Risk';
        document.getElementById('mlAlertText').textContent = `Models predict ${rainProb}% rain probability with storm severity ${severity}/10. Stay alert and check forecasts regularly.`;
    } else {
        alertBox.className = 'ml-alert ml-alert--success';
        document.getElementById('mlAlertTitle').textContent = '✅ Favorable Conditions';
        document.getElementById('mlAlertText').textContent = `All ML models indicate low risk. Rain: ${rainProb}%, Flood: ${floodRisk}%, Typhoon: ${typhoonLikelihood}%. Conditions are safe.`;
    }
    document.getElementById('mlLastUpdate').textContent = 'ML ran at ' + new Date().toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' });
}

function setMLCard(valId, val, barId, barPct, labelId, labelText) {
    document.getElementById(valId).textContent = val;
    document.getElementById(labelId).textContent = labelText;
    animateBar(barId, barPct);
}
function animateBar(id, pct) {
    const el = document.getElementById(id);
    if (el) setTimeout(() => { el.style.width = Math.round(pct) + '%'; }, 100);
}
function setConfBar(barId, val, valId) {
    const bar = document.getElementById(barId), lbl = document.getElementById(valId);
    if (bar) bar.style.width = val + '%';
    if (lbl) lbl.textContent = val + '%';
}

/* ══════════════════════════════════════════════════
   GEOLOCATION + BOOT
══════════════════════════════════════════════════ */
async function reverseGeocode(lat, lon) {
    try {
        const r = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`);
        const d = await r.json();
        APP.userLocation = d.address?.city || d.address?.municipality || d.display_name?.split(',')[0] || 'Philippines';
        document.getElementById('userLocation').textContent = APP.userLocation + ' · ' + lat.toFixed(4) + '°N, ' + lon.toFixed(4) + '°E';
        updateMapMarkers();
    } catch {
        document.getElementById('userLocation').textContent = lat.toFixed(4) + '°N, ' + lon.toFixed(4) + '°E';
    }
}

function boot() {
    initMap();
    fetchWeather(APP.userLat, APP.userLon);
    fetchTyphoons();

    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            pos => {
                const { latitude: lat, longitude: lon } = pos.coords;
                if (Math.abs(lat - APP.userLat) > 0.1 || Math.abs(lon - APP.userLon) > 0.1) {
                    APP.userLat = lat; APP.userLon = lon;
                    fetchWeather(lat, lon);
                    APP.map.setView([lat, lon], 8);
                }
                reverseGeocode(lat, lon);
                updateMapMarkers();
            },
            () => {
                document.getElementById('userLocation').textContent = 'Philippines (default) · Enable location for local data';
                updateMapMarkers();
            },
            { timeout: 8000, maximumAge: 60000 }
        );
    } else {
        updateMapMarkers();
    }

    setInterval(() => fetchWeather(APP.userLat, APP.userLon), 600000);
    setInterval(fetchTyphoons, 300000);
    setInterval(updateDateTime, 1000);
    updateDateTime();
}

/* ══════════════════════════════════════════════════
   FORECAST MODAL
══════════════════════════════════════════════════ */
function openForecastModal(idx) {
    const d = APP.forecastDays[idx]; if (!d) return;
    const condIcon = d.precipProb > 70 ? 'fa-cloud-showers-heavy' : d.precipProb > 40 ? 'fa-cloud-sun-rain' : d.windSpeed > 62 ? 'fa-wind' : 'fa-cloud-sun';
    const dayIcon = d.precipProb > 80 ? (d.windSpeed > 62 ? '⛈️' : '🌧️') : d.precipProb > 50 ? '🌦️' : d.precipProb > 30 ? '⛅' : '☀️';
    const condText = d.precipProb > 70 ? 'Rainy / Showers' : d.precipProb > 40 ? 'Partly Cloudy' : 'Mostly Sunny';

    document.getElementById('modalDayIcon').textContent = dayIcon;
    document.getElementById('modalDayName').textContent = d.dayName;
    document.getElementById('modalDayDate').textContent = d.date || '';
    document.getElementById('modalConditionText').textContent = condText;
    document.getElementById('modalCondIcon').className = 'fas ' + condIcon;
    document.getElementById('modalTempHigh').innerHTML = `${d.maxTemp}<span class="unit">°C</span>`;
    document.getElementById('modalTempLow').textContent = `/ ${d.minTemp}°C`;

    document.getElementById('detailRainProb').textContent = d.precipProb + '%';
    document.getElementById('detailRainProbSub').textContent = d.precipProb >= 80 ? 'High — expect showers' : d.precipProb >= 50 ? 'Moderate chance' : 'Low probability';
    document.getElementById('detailRainfall').textContent = d.precip + ' mm';
    document.getElementById('detailRainfallSub').textContent = d.precip > 30 ? 'Heavy — flooding possible' : d.precip > 10 ? 'Moderate rainfall' : 'Light precipitation';
    document.getElementById('detailTempRange').textContent = `${d.minTemp}°C – ${d.maxTemp}°C`;
    document.getElementById('detailTempSub').textContent = d.maxTemp >= 36 ? 'Dangerously hot' : d.maxTemp >= 32 ? 'Very warm day' : 'Comfortable range';
    document.getElementById('detailHumidity').textContent = (d.humidity ?? APP.weatherData?.humidity ?? '—') + '%';
    document.getElementById('detailHumiditySub').textContent = 'Estimated';
    document.getElementById('detailWindSpeed').textContent = d.windSpeed ? d.windSpeed + ' km/h' : '—';
    document.getElementById('detailWindDesc').textContent = !d.windSpeed ? '—' : d.windSpeed > 88 ? 'Signal #3 — storm force' : d.windSpeed > 62 ? 'Signal #2 — strong winds' : d.windSpeed > 39 ? 'Signal #1 — moderate' : 'Light breeze';
    document.getElementById('detailPressure').textContent = d.pressure ? d.pressure + ' hPa' : '—';
    document.getElementById('detailPressureSub').textContent = !d.pressure ? '—' : d.pressure < 1005 ? 'Critical low' : d.pressure < 1009 ? 'Low pressure' : 'Normal range';

    const _hum = d.humidity ?? APP.weatherData?.humidity ?? 70;
    const _wind = d.windSpeed ?? 0;
    const _temp = d.maxTemp ?? 30;
    const _rain = d.precipProb ?? 0;
    const comfort = Math.max(1, Math.min(10, Math.round(10 - Math.min(4, _rain / 25) - Math.min(3, _wind / 40) - Math.max(0, (_hum - 75) / 25) - Math.max(0, (_temp - 34) / 4))));

    document.getElementById('statRainProb').textContent = d.precipProb;
    document.getElementById('statRainDesc').textContent = _rain >= 80 ? 'High — expect showers' : _rain >= 50 ? 'Moderate — bring umbrella' : 'Low — likely dry';
    document.getElementById('statTempHigh').textContent = d.maxTemp;
    document.getElementById('statTempDesc').textContent = d.maxTemp >= 36 ? 'Danger — avoid outdoors' : d.maxTemp >= 33 ? 'Caution — limit activity' : 'Comfortable range';
    document.getElementById('statComfort').textContent = comfort;
    document.getElementById('statComfortDesc').textContent = comfort >= 8 ? 'Excellent — great day!' : comfort >= 6 ? 'Good — minor discomfort' : comfort >= 4 ? 'Moderate — take it easy' : 'Poor — limit outdoor time';

    const adv = document.getElementById('weatherAdvice');
    if (d.precipProb >= 80 || d.windSpeed >= 62) {
        adv.className = 'tt-modal__advice tt-modal__advice--danger';
        document.getElementById('adviceTitle').textContent = '⚠️ Weather Warning';
        document.getElementById('adviceText').textContent = d.windSpeed >= 62 ? `Strong winds (${d.windSpeed} km/h) forecast. Secure loose objects.` : `Heavy rain (${d.precip}mm) likely. Flood risk — keep NDRRMC (911) ready.`;
    } else if (d.precipProb >= 40) {
        adv.className = 'tt-modal__advice tt-modal__advice--caution';
        document.getElementById('adviceTitle').textContent = '☔ Weather Advisory';
        document.getElementById('adviceText').textContent = `Moderate rain (${d.precipProb}%). Carry an umbrella and avoid flood-prone areas.`;
    } else {
        adv.className = 'tt-modal__advice tt-modal__advice--safe';
        document.getElementById('adviceTitle').textContent = '✅ Conditions Favorable';
        document.getElementById('adviceText').textContent = `Low rain risk (${d.precipProb}%) with ${d.minTemp}–${d.maxTemp}°C. Good for outdoor activities.`;
    }

    document.getElementById('forecastModal').classList.add('tt-modal--open');
    const tempPct = Math.min(100, Math.round(((d.maxTemp - 20) / 20) * 100));
    setTimeout(() => {
        document.getElementById('statRainBar').style.width = d.precipProb + '%';
        document.getElementById('statTempBar').style.width = tempPct + '%';
        document.getElementById('statComfortBar').style.width = (comfort * 10) + '%';
    }, 80);
}

function closeForecastModal() {
    document.getElementById('forecastModal').classList.remove('tt-modal--open');
    ['statRainBar', 'statTempBar', 'statComfortBar'].forEach(id => {
        const el = document.getElementById(id); if (el) el.style.width = '0';
    });
}

function askAIAboutDay() {
    const dayName = document.getElementById('modalDayName')?.textContent || 'this day';
    const dayDate = document.getElementById('modalDayDate')?.textContent || '';
    const tempHigh = document.getElementById('statTempHigh')?.textContent || '—';
    const rainProb = document.getElementById('statRainProb')?.textContent || '—';
    const rainfall = document.getElementById('detailRainfall')?.textContent || '—';
    const windSpeed = document.getElementById('detailWindSpeed')?.textContent || '—';
    const humidity = document.getElementById('detailHumidity')?.textContent || '—';
    const condition = document.getElementById('modalConditionText')?.textContent || '—';
    const comfort = document.getElementById('statComfort')?.textContent || '—';
    const advice = document.getElementById('adviceText')?.textContent || '—';

    const message = `What should I prepare for the weather on ${dayName} (${dayDate})? ` +
        `Forecast: Condition: ${condition}, High: ${tempHigh}°C, Rain: ${rainProb}%, ` +
        `Expected rainfall: ${rainfall}, Wind: ${windSpeed}, Humidity: ${humidity}, ` +
        `Comfort score: ${comfort}/10. Advisory: ${advice}. Give specific practical advice.`;

    closeForecastModal();
    document.getElementById('chatBubbleWindow').classList.add('tt-chat-window--open');
    setTimeout(() => askQuestion(message), 300);
}

/* ══════════════════════════════════════════════════
   AI CHAT  — Groq API (llama-3.3-70b-versatile)
══════════════════════════════════════════════════ */
function toggleChat() {
    document.getElementById('chatBubbleWindow').classList.toggle('tt-chat-window--open');
}
function clearChatHistory() { document.getElementById('clearChatModal').classList.add('tt-modal--open'); }
function closeClearChatModal() { document.getElementById('clearChatModal').classList.remove('tt-modal--open'); }
function confirmClearChat() {
    APP.chatHistory = [];
    document.getElementById('chatContainer').innerHTML = '';
    closeClearChatModal();
    addChatMessage('bot', '🗑️ Chat history cleared. How can I help you today?');
}

function addChatMessage(role, text) {
    const c = document.getElementById('chatContainer');
    const d = document.createElement('div');
    d.className = `tt-msg tt-msg--${role === 'user' ? 'user' : 'bot'}`;
    const time = new Date().toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' });
    const avatar = role === 'user'
        ? '<div class="tt-msg__avatar"><i class="fas fa-user"></i></div>'
        : '<div class="tt-msg__avatar"><i class="fas fa-robot"></i></div>';
    const fmt = text
        .replace(/\n/g, '<br>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    d.innerHTML = `${avatar}<div><div class="tt-msg__bubble">${fmt}</div><div class="tt-msg__time">${time}</div></div>`;
    c.appendChild(d);
    c.scrollTop = c.scrollHeight;
}

function showTyping() {
    const c = document.getElementById('chatContainer');
    const d = document.createElement('div');
    d.className = 'tt-msg tt-msg--bot'; d.id = 'typingIndicator';
    d.innerHTML = '<div class="tt-msg__avatar"><i class="fas fa-robot"></i></div><div class="tt-typing"><span></span><span></span><span></span></div>';
    c.appendChild(d); c.scrollTop = c.scrollHeight;
}
function hideTyping() { document.getElementById('typingIndicator')?.remove(); }

function buildSystemPrompt() {
    let ctx = 'You are Ligtas AI, a warm and knowledgeable weather safety assistant specializing in Philippine tropical weather and disaster preparedness.\n';
    ctx += `User location: ${APP.userLocation}.\n`;
    ctx += `Current date/time: ${new Date().toLocaleString('en-PH', { timeZone: 'Asia/Manila', weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}.\n\n`;
    ctx += 'Be conversational, empathetic, and safety-focused. Reference past conversation naturally. Give direct, actionable advice.\n\n';

    if (APP.weatherData) {
        const { windSpeed: w, temperature: t, pressure: p, humidity: h } = APP.weatherData;
        ctx += `=== CURRENT WEATHER ===\nWind: ${w} km/h | Temp: ${t}°C | Pressure: ${p} hPa | Humidity: ${h}%\n`;
        if (parseFloat(h) >= 95) ctx += '⚠️ CRITICAL HUMIDITY\n';
        if (parseFloat(p) < 1005) ctx += '⚠️ CRITICAL PRESSURE\n';
        if (parseFloat(w) > 118) ctx += '🌪️ TYPHOON-FORCE WINDS (Signal #4+)\n';
        else if (parseFloat(w) > 88) ctx += '⚠️ STORM-FORCE WINDS (Signal #3)\n';
        else if (parseFloat(w) > 62) ctx += '⚠️ STRONG WINDS (Signal #2)\n';
        ctx += '\n';
    }

    if (APP.typhoonData.length) {
        ctx += '=== ACTIVE TYPHOONS ===\n';
        APP.typhoonData.forEach((t, i) => {
            ctx += `${i + 1}. ${t.name} — Wind: ${t.windSpeed} km/h, Distance: ${t.distance} km`;
            if (t.distance < 300) ctx += ' ⚠️ IMMEDIATE DANGER';
            else if (t.distance < 600) ctx += ' ⚠️ HIGH ALERT';
            ctx += '\n';
        });
        ctx += '\n';
    } else {
        ctx += '=== TYPHOON STATUS ===\nNo active typhoons in the Western Pacific right now.\n\n';
    }

    ctx += '=== PAGASA SIGNALS ===\n#1: 39–61 km/h | #2: 62–88 | #3: 89–117 | #4: 118–184 | #5: 185+\n';
    ctx += '=== EMERGENCY CONTACTS ===\nNDRRMC: 911 | PAGASA: (02) 8284-0800 | Red Cross: 143\n';
    return ctx;
}

async function sendMessage() {
    const input = document.getElementById('messageInput');
    const btn = document.getElementById('sendBtn');
    const msg = input.value.trim();
    if (!msg) return;

    input.value = ''; btn.disabled = true;
    addChatMessage('user', msg);
    APP.chatHistory.push({ role: 'user', content: msg });
    showTyping();
    document.getElementById('chatStatus').textContent = 'Thinking…';

    // Build messages array: system + recent history (last 20) + current
    const messages = [
        { role: 'system', content: buildSystemPrompt() },
        ...APP.chatHistory.slice(-20).slice(0, -1).map(h => ({ role: h.role, content: h.content })),
        { role: 'user', content: msg },
    ];

    try {
        const res = await fetch(CONFIG.GROQ_ENDPOINT, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${CONFIG.GROQ_API_KEY}`,
            },
            body: JSON.stringify({
                model: CONFIG.GROQ_MODEL,
                messages,
                temperature: 0.7,
                max_tokens: 800,
                top_p: 0.9,
            }),
        });

        hideTyping();

        if (res.status === 401) {
            addChatMessage('bot', '❌ Invalid API key. Please check the configuration.');
        } else if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            const errMsg = err.error?.message || `HTTP ${res.status}`;
            if (errMsg.toLowerCase().includes('rate limit') || errMsg.toLowerCase().includes('tpd')) {
                addChatMessage('bot', '⏳ Rate limit reached. Please wait a minute and try again.\n\nEmergency: NDRRMC 911 | PAGASA (02) 8284-0800');
            } else {
                addChatMessage('bot', `⚠️ AI error: ${errMsg}`);
            }
        } else {
            const data = await res.json();
            const reply = data.choices?.[0]?.message?.content || 'Sorry, I could not get a response.';
            addChatMessage('bot', reply);
            APP.chatHistory.push({ role: 'assistant', content: reply });

            // Map fly-to if a Philippine location is mentioned
            const found = extractLocationFromText(msg + ' ' + reply);
            if (found) flyMapToLocation(found.name, found.coords);
        }
    } catch (e) {
        hideTyping();
        addChatMessage('bot', '⚠️ Connection error. Check your internet and try again.\n\nEmergency: NDRRMC 911 | PAGASA (02) 8284-0800');
    }

    btn.disabled = false;
    document.getElementById('chatStatus').textContent = 'Online & Ready';
}

function askQuestion(q) {
    document.getElementById('messageInput').value = q;
    sendMessage();
}

/* ══════════════════════════════════════════════════
   HELPERS
══════════════════════════════════════════════════ */
function haversineKm(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function fmtDate(offset) {
    const d = new Date(); d.setDate(d.getDate() + offset);
    return d.toISOString().slice(0, 10);
}

/* ══════════════════════════════════════════════════
   KEYBOARD + MODAL CLOSE
══════════════════════════════════════════════════ */
document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
        document.querySelectorAll('.tt-modal--open').forEach(m => m.classList.remove('tt-modal--open'));
        document.getElementById('chatBubbleWindow').classList.remove('tt-chat-window--open');
    }
});

/* ══════════════════════════════════════════════════
   INIT
══════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', boot);
