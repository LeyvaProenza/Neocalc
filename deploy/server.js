import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { exec } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 8000;
const DB_FILE = path.join(__dirname, 'patients.json');
const API_TOKEN = process.env.NEO_API_KEY || null;

if (!API_TOKEN) {
    console.log('⚠️  ADVERTENCIA: NEO_API_KEY no configurada. POST /api/patients no tiene autenticación.');
}

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const pathname = url.pathname;

    // API endpoints
    if (pathname === '/api/patients') {
        if (req.method === 'GET') {
            fs.readFile(DB_FILE, 'utf8', (err, data) => {
                res.writeHead(200, { 
                    'Content-Type': 'application/json; charset=utf-8',
                    'Cache-Control': 'no-store, no-cache, must-revalidate'
                });
                if (err) {
                    res.end(JSON.stringify({}));
                } else {
                    res.end(data || '{}');
                }
            });
            return;
        } else if (req.method === 'POST') {
            // Require API key for write operations if configured
            if (API_TOKEN) {
                const providedKey = req.headers['x-api-key'];
                if (!providedKey || providedKey !== API_TOKEN) {
                    res.writeHead(401, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: 'Unauthorized. Provide x-api-key header.' }));
                    return;
                }
            }
            let body = '';
            req.on('data', chunk => {
                body += chunk.toString();
            });
            req.on('end', () => {
                try {
                    const payload = JSON.parse(body);
                    fs.writeFile(DB_FILE, JSON.stringify(payload, null, 4), 'utf8', (err) => {
                        if (err) {
                            res.writeHead(500, { 'Content-Type': 'application/json' });
                            res.end(JSON.stringify({ error: err.message }));
                        } else {
                            console.log('[NeoCalc IESS] Base de datos JSON actualizada en disco.');
                            res.writeHead(200, { 'Content-Type': 'application/json' });
                            res.end(JSON.stringify({ status: 'success' }));
                        }
                    });
                } catch (e) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: 'Invalid JSON' }));
                }
            });
            return;
        }
    }

    // Static files serving
    let filePath = path.join(__dirname, pathname === '/' ? 'index.html' : pathname);
    
    // Safety check: ensure file path stays within current directory (case-insensitive and normalized for Windows)
    const safeBase = path.resolve(__dirname).toLowerCase();
    const safeFilePath = path.resolve(filePath).toLowerCase();
    
    if (!safeFilePath.startsWith(safeBase)) {
        res.writeHead(403, { 'Content-Type': 'text/plain' });
        res.end('403 Forbidden');
        return;
    }

    fs.stat(filePath, (err, stats) => {
        if (err || !stats.isFile()) {
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            res.end('404 Not Found');
            return;
        }

        const ext = path.extname(filePath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';

        fs.readFile(filePath, (err, content) => {
            if (err) {
                res.writeHead(500, { 'Content-Type': 'text/plain' });
                res.end('500 Internal Server Error');
            } else {
                res.writeHead(200, { 
                    'Content-Type': contentType,
                    'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
                    'Pragma': 'no-cache',
                    'Expires': '0'
                });
                res.end(content);
            }
        });
    });
});

server.listen(PORT, () => {
    const url = `http://localhost:${PORT}`;
    console.log('==================================================');
    console.log(' NeoCalc IESS — Servidor Node.js en ejecución');
    console.log(` Abriendo aplicación en: ${url}`);
    console.log(` Guardando registros en: ${DB_FILE}`);
    console.log(' Presione Ctrl+C en esta consola para detener.');
    console.log('==================================================');

    // Auto open browser on Windows
    exec(`start ${url}`, (err) => {
        if (err) {
            console.log(`Nota: No se pudo abrir el navegador automáticamente: ${err.message}`);
        }
    });
});
