import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const apps = [
  {
    key: 'mgmt',
    name: 'EduA Management',
    tag: 'MGMT',
    dir: 'edu a management',
    color: '\x1b[34m',
    webUrl: 'http://localhost:5173',
    apiUrl: 'http://localhost:5001',
    webReadyPattern: /Local:\s+http:\/\/localhost:5173/i,
    apiReadyPattern: /5001|API aktif|running on/i,
    webReady: false,
    apiReady: false,
    failed: false,
  },
  {
    key: 'exam',
    name: 'EduA Exam',
    tag: 'EXAM',
    dir: 'edu a exam',
    color: '\x1b[33m',
    webUrl: 'http://localhost:5174',
    apiUrl: 'http://localhost:5002',
    webReadyPattern: /Local:\s+http:\/\/localhost:5174/i,
    apiReadyPattern: /5002|Express running/i,
    webReady: false,
    apiReady: false,
    failed: false,
  },
  {
    key: 'landing',
    name: 'EduA Landing Page',
    tag: 'WEB ',
    dir: 'edua_landing-page',
    color: '\x1b[36m',
    webUrl: 'http://localhost:5175',
    apiUrl: 'http://localhost:5005',
    webReadyPattern: /Local:\s+http:\/\/localhost:5175/i,
    apiReadyPattern: /5005|API aktif|running on|listening/i,
    webReady: false,
    apiReady: false,
    failed: false,
  },
];

const RESET = '\x1b[0m';
const GREEN = '\x1b[32m';
const RED = '\x1b[31m';
const BOLD = '\x1b[1m';
const DIM = '\x1b[2m';

const children = [];
let summaryPrinted = false;

function printSummaryBox(final = false) {
  const allReady = apps.every((a) => a.webReady && a.apiReady);
  if (final && summaryPrinted && !allReady) return;
  if (allReady) summaryPrinted = true;

  console.log('\n====================================================================');
  if (allReady) {
    console.log(`${GREEN}${BOLD}  SUKSES! SEMUA SISTEM EDUA SUDAH AKTIF & SIAP DIGUNAKAN${RESET}`);
  } else {
    console.log(`${BOLD}  STATUS RINGKAS SERVER EDUA${RESET}`);
  }
  console.log('====================================================================');
  for (const app of apps) {
    const ok = app.webReady && app.apiReady;
    const statusText = app.failed
      ? `${RED}GAGAL${RESET}`
      : ok
      ? `${GREEN}SUKSES AKTIF${RESET}`
      : `${DIM}Memuat...${RESET}`;
    console.log(
      `  ${app.color}${BOLD}${app.name.padEnd(18)}${RESET} | Web: ${app.webUrl} | API: ${app.apiUrl} | ${statusText}`
    );
  }
  console.log('====================================================================');
  console.log(`${DIM}  Tekan Ctrl+C untuk menghentikan semua server.${RESET}\n`);
}

console.log(`${BOLD}=== Menjalankan Semua Sistem EduA Secara Serentak ===${RESET}`);
console.log(`${DIM}Mohon tunggu sebentar sampai semua server selesai booting...${RESET}\n`);

for (const app of apps) {
  const cwd = path.join(__dirname, app.dir);
  if (!fs.existsSync(path.join(cwd, 'node_modules'))) {
    app.failed = true;
    console.log(`${RED}[${app.tag}] node_modules belum ada. Jalankan '.\\setup.ps1' terlebih dahulu.${RESET}`);
    continue;
  }

  const child = spawn('npm run dev', {
    cwd,
    shell: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  const prefix = `${app.color}[${app.tag}]${RESET} `;

  const handleLine = (line, isErr = false) => {
    const clean = line.replace(/\x1b\[[0-9;]*m/g, '').trim();
    if (!clean) return;

    if (app.webReadyPattern.test(clean)) app.webReady = true;
    if (app.apiReadyPattern.test(clean)) app.apiReady = true;

    // Tampilkan log penting atau error saja agar terminal tetap rapi
    const isImportant =
      isErr ||
      /Local:|ready in|aktif di|running on|ERROR|EADDRINUSE|not recognized|gagal/i.test(clean);

    if (isImportant) {
      console.log(`${prefix}${clean}`);
    }

    if (app.webReady && app.apiReady && !summaryPrinted && apps.every((a) => a.webReady && a.apiReady)) {
      printSummaryBox(true);
    }
  };

  const pipeStream = (stream, isErr) => {
    let buffer = '';
    stream.on('data', (chunk) => {
      buffer += chunk.toString();
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? '';
      for (const line of lines) handleLine(line, isErr);
    });
    stream.on('end', () => {
      if (buffer.trim()) handleLine(buffer, isErr);
    });
  };

  pipeStream(child.stdout, false);
  pipeStream(child.stderr, true);

  child.on('exit', (code) => {
    if (code && code !== 0) {
      app.failed = true;
      console.log(`${RED}${prefix}berhenti dengan error (exit code ${code}).${RESET}`);
    }
  });

  children.push(child);
}

// Fallback tampilkan ringkasan setelah 6 detik jika salah satu API tidak mencetak pola standar
setTimeout(() => {
  if (!summaryPrinted) {
    printSummaryBox(false);
  }
}, 6000);

function shutdown() {
  console.log('\nMenghentikan seluruh server EduA...');
  for (const c of children) {
    if (!c.killed) {
      try {
        if (process.platform === 'win32' && c.pid) {
          spawn('taskkill', ['/pid', String(c.pid), '/f', '/t'], { stdio: 'ignore' });
        } else {
          c.kill('SIGTERM');
        }
      } catch {
        // ignore
      }
    }
  }
  setTimeout(() => process.exit(0), 500);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
