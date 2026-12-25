# Cara Update Website EduA ke cPanel

---

## Setup Awal (Cukup Dilakukan 1 Kali Saja)

1. **[Di PC]** Buka PowerShell di folder `f:\semster 5\edu-a`, lalu jalankan:
   ```powershell
   .\deploy-push.ps1
   ```
   *(Tunggu sampai selesai push ke GitHub branch `deploy`).*

2. **[Di cPanel -> Terminal]** Clone branch `deploy` ke folder `~/repo_edua`:
   ```bash
   git clone --depth 1 --branch deploy https://github.com/bima204/edu_a.git ~/repo_edua
   ```

3. **[Di cPanel -> Terminal]** Buat skrip `~/update.sh` (copy-paste semua baris di bawah ini sekaligus lalu tekan Enter):
```bash
cat << 'EOF' > ~/update.sh
#!/bin/bash
set -e
cd ~/repo_edua
git fetch origin deploy
git reset --hard origin/deploy

sync_app() {
  NAME=$1
  if [ -d ~/repo_edua/$NAME ]; then
    echo "Updating $NAME..."
    cp -f ~/repo_edua/$NAME/app.js ~/apps/$NAME/app.js
    cp -f ~/repo_edua/$NAME/package.json ~/apps/$NAME/package.json
    rm -rf ~/apps/$NAME/dist
    cp -r ~/repo_edua/$NAME/dist ~/apps/$NAME/dist
    cp -rf ~/repo_edua/$NAME/api/* ~/apps/$NAME/api/
    chmod -R 755 ~/apps/$NAME/api
    mkdir -p ~/apps/$NAME/tmp
    touch ~/apps/$NAME/tmp/restart.txt
  fi
}

sync_app landing
sync_app management
sync_app exam
echo "SELESAI! Semua aplikasi sudah di-update & di-restart."
EOF
chmod +x ~/update.sh
```

4. **[Di cPanel -> Terminal]** Jalankan update pertama:
   ```bash
   bash ~/update.sh
   ```

---

## Update Harian (Setiap Kali Ada Perubahan Kode)

Setelah 4 langkah setup awal di atas selesai, ke depannya **cukup 2 langkah ini saja**:

1. **[Di PC]** Jalankan di PowerShell (`f:\semster 5\edu-a`):
   ```powershell
   .\deploy-push.ps1
   ```
   *(Atau kalau cuma ubah 1 aplikasi saja: `.\deploy-push.ps1 -Target landing`, `-Target management`, atau `-Target exam`).*

2. **[Di cPanel -> Terminal]** Jalankan:
   ```bash
   bash ~/update.sh
   ```

---

## Catatan Penting
- File `.env`, `node_modules`, database MySQL, foto di `static/`, dan sesi WhatsApp **tidak akan tertimpa**.
- Jika ada tambahan library baru di `api/package.json`, setelah `bash ~/update.sh` jalankan:
  ```bash
  unset npm_config_prefix NPM_CONFIG_PREFIX && npm --prefix ~/apps/<nama_app>/api install --omit=dev && touch ~/apps/<nama_app>/tmp/restart.txt
  ```
- Untuk backup source code ke branch `main` GitHub tetap pakai `git add . ; git commit -m "update" ; git push origin main`.
