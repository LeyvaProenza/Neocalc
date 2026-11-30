const CACHE_NAME = 'nicucalc-v1.0.1';

const PRECACHE_URLS = [
    './',
    './index.html',
    './antibioticos.html',
    './ballard.html',
    './bilirrubina.html',
    './bilirrubina_aap.html',
    './configuracion.html',
    './enfermeria.html',
    './fenton.html',
    './glucosa.html',
    './infusiones.html',
    './insulina.html',
    './intergrowth.html',
    './liquidos.html',
    './liquidos_guardia.html',
    './medicamentos.html',
    './nutricion.html',
    './scores.html',
    './tension.html',
    './styles.css',
    './manifest.json',
    './icons/icon.svg',
    './icons/icon-192.png',
    './icons/icon-512.png',
    './theme.js',
    './utils.js',
    './app.js',
    './antibioticos.js',
    './ballard.js',
    './bilirrubina.js',
    './bilirrubina_aap.js',
    './enfermeria.js',
    './fenton.js',
    './glucosa.js',
    './infusiones.js',
    './insulina.js',
    './intergrowth.js',
    './liquidos.js',
    './liquidos_guardia.js',
    './medicamentos.js',
    './scores.js',
    './tension.js',
    './ARCHIVOS/ballard_slices/semantic/postura_0.svg',
    './ARCHIVOS/ballard_slices/semantic/postura_1.svg',
    './ARCHIVOS/ballard_slices/semantic/postura_2.svg',
    './ARCHIVOS/ballard_slices/semantic/postura_3.svg',
    './ARCHIVOS/ballard_slices/semantic/postura_4.svg',
    './ARCHIVOS/ballard_slices/semantic/ventana_minus1.svg',
    './ARCHIVOS/ballard_slices/semantic/ventana_0.svg',
    './ARCHIVOS/ballard_slices/semantic/ventana_1.svg',
    './ARCHIVOS/ballard_slices/semantic/ventana_2.svg',
    './ARCHIVOS/ballard_slices/semantic/ventana_3.svg',
    './ARCHIVOS/ballard_slices/semantic/ventana_4.svg',
    './ARCHIVOS/ballard_slices/semantic/retroceso_0.svg',
    './ARCHIVOS/ballard_slices/semantic/retroceso_1.svg',
    './ARCHIVOS/ballard_slices/semantic/retroceso_2.svg',
    './ARCHIVOS/ballard_slices/semantic/retroceso_3.svg',
    './ARCHIVOS/ballard_slices/semantic/retroceso_4.svg',
    './ARCHIVOS/ballard_slices/semantic/popliteo_minus1.svg',
    './ARCHIVOS/ballard_slices/semantic/popliteo_0.svg',
    './ARCHIVOS/ballard_slices/semantic/popliteo_1.svg',
    './ARCHIVOS/ballard_slices/semantic/popliteo_2.svg',
    './ARCHIVOS/ballard_slices/semantic/popliteo_3.svg',
    './ARCHIVOS/ballard_slices/semantic/popliteo_4.svg',
    './ARCHIVOS/ballard_slices/semantic/popliteo_5.svg',
    './ARCHIVOS/ballard_slices/semantic/bufanda_minus1.svg',
    './ARCHIVOS/ballard_slices/semantic/bufanda_0.svg',
    './ARCHIVOS/ballard_slices/semantic/bufanda_1.svg',
    './ARCHIVOS/ballard_slices/semantic/bufanda_2.svg',
    './ARCHIVOS/ballard_slices/semantic/bufanda_3.svg',
    './ARCHIVOS/ballard_slices/semantic/bufanda_4.svg',
    './ARCHIVOS/ballard_slices/semantic/talon_minus1.svg',
    './ARCHIVOS/ballard_slices/semantic/talon_0.svg',
    './ARCHIVOS/ballard_slices/semantic/talon_1.svg',
    './ARCHIVOS/ballard_slices/semantic/talon_2.svg',
    './ARCHIVOS/ballard_slices/semantic/talon_3.svg',
    './ARCHIVOS/ballard_slices/semantic/talon_4.svg'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => cache.addAll(PRECACHE_URLS))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(
                keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
            )
        ).then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;

    const url = new URL(req.url);
    if (url.origin !== self.location.origin) return;
    if (url.pathname.startsWith('/api/')) return;

    // Cache-first for static media assets (Ballard SVGs, icons)
    if (url.pathname.includes('/ARCHIVOS/') || url.pathname.includes('/icons/')) {
        event.respondWith(
            caches.match(req).then((cached) => {
                if (cached) return cached;
                return fetch(req).then((resp) => {
                    if (resp && resp.ok) {
                        const clone = resp.clone();
                        caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
                    }
                    return resp;
                });
            })
        );
        return;
    }

    // Network-first with cache fallback for HTML, JS, CSS
    event.respondWith(
        fetch(req)
            .then((resp) => {
                if (resp && resp.ok) {
                    const clone = resp.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
                }
                return resp;
            })
            .catch(() => caches.match(req))
    );
});
