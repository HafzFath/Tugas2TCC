# Panduan Lengkap Deploy Aplikasi Notes ke GCP (Cloud SQL / VM)

Karena Anda memilih **Opsi 1 (Panduan Lengkap)**, berikut adalah langkah-langkah detail (copy-paste) untuk memigrasikan Database MySQL dari lokal ke Google Cloud Platform (GCP) serta men-deploy Frontend agar bisa diakses menggunakan IP Publik VM.

---

## TAHAP 1: Menjalankan dan Menguji Aplikasi Secara Lokal
Sebelum migrasi ke Cloud, Anda **WAJIB** membuktikan bahwa aplikasi berjalan lancar di komputer lokal Anda (syarat tugas).

1. Buka XAMPP / Laragon, lalu **Nyalahkan MySQL**.
2. Buka `phpMyAdmin` (biasanya di `http://localhost/phpmyadmin`).
3. Buat database baru bernama `notes_db`.
4. Buka tab **Import**, lalu masukkan file `notes.sql` yang telah saya buat di folder `Tugas2`.
5. Buka Terminal/PowerShell baru di dalam folder `Tugas2`, dan jalankan:
   ```bash
   node server.js
   ```
6. Buka file `index.html` dari browser Anda (bisa didrag ke Chrome atau gunakan Live Server).
7. Uji tambah, hapus, dan edit catatan.
📸 **SCREENSHOT TAHAP 1:**  
- Aplikasi frontend berjalan di browser lokal.
- Tabel/Database `notes` terisi di localhost phpMyAdmin.
- Hasil *hit* endpoint `/api/notes` memakai Postman.

---

## TAHAP 2: Migrasi Database ke GCP (Pilih Cloud SQL atau VM)

Anda bisa memilih salah satu cara yang paling mudah dari syarat tugas: **MySQL di VM (Compute Engine)**. Ini jauh lebih murah dan mudah dikontrol dibanding layanan Cloud SQL berbayar instans.

### A. Membuat Virtual Machine (VM) di GCP
1. Buka [Google Cloud Console](https://console.cloud.google.com).
2. Pergi ke **Compute Engine > VM Instances > Create Instance**.
3. Isi detail:
   - Name: `notes-server`
   - Region: `asia-southeast2` (Jakarta)
   - Machine type: `e2-micro` (Free tier)
   - Boot disk: **Ubuntu 20.04 LTS** atau 22.04 LTS (ukurannya 10GB).
   - Firewall: **Centang "Allow HTTP Traffic" & "Allow HTTPS Traffic"**.
4. Klik **Create**. Tunggu hingga mendapat **External IP** (IP Publik).

### B. Install Web Server & MySQL di VM (via SSH)
1. Klik tombol **SSH** di baris VM Anda untuk membuka terminal Cloud.
2. Jalankan perintah instalasi berikut secara berurutan:
   ```bash
   sudo apt update
   sudo apt install nginx mysql-server -y
   ```

### C. Import Database Lokal ke MySQL VM
Kita harus memindahkan file lokal `notes.sql` Anda ke VM untuk direstore.
1. Di terminal SSH VM Anda, buat file SQL tersebut:
   ```bash
   nano notes.sql
   ```
2. **Copy seluruh isi paste teks** dari file `notes.sql` yang ada di VSCode lokal Anda, lalu paste ke terminal nano di SSH (Klik kanan/Ctrl+Shift+V).
3. Simpan dan Keluar: Tekan `Ctrl + X`, lalu tekan `Y`, lalu `Enter`.
4. Masuk ke MySQL di VM:
   ```bash
   sudo mysql
   ```
5. Buat user dan import datanya:
   ```sql
   CREATE DATABASE notes_db;
   USE notes_db;
   source notes.sql;
   
   -- (Jika Anda mau Cloud Backend Anda bisa konek kemari juga)
   CREATE USER 'root'@'%' IDENTIFIED BY 'passwordrahasia123';
   GRANT ALL PRIVILEGES ON notes_db.* TO 'root'@'%';
   FLUSH PRIVILEGES;
   EXIT;
   ```
📸 **SCREENSHOT TAHAP 2:**
- Proses eksekusi SSH dan pembuatan tabel MySQL di console VM GCP.

---

## TAHAP 3: Deploy Frontend Aplikasi ke Public IP VM (BONUS NILAI)
Agar frontend estetik (HTML/CSS/JS) dapat dilihat dosen lewat IP Publik VM.

1. Kembali ke terminal SSH VM GCP Anda.
2. Kita akan membersihkan folder web bawaan Nginx dan membuat folder baru kita:
   ```bash
   sudo rm -rf /var/www/html/*
   sudo mkdir -p /var/www/html/notes
   sudo chown -R $USER:$USER /var/www/html
   ```
3. Buat file `index.html`:
   ```bash
   nano /var/www/html/index.html
   ```
   *Copy-Paste* seluruh kodingan dari `public/index.html` lokal Anda -> Save (`Ctrl+X -> Y -> Enter`).

4. Buat file `style.css`:
   ```bash
   nano /var/www/html/style.css
   ```
   *Copy-Paste* seluruh kodingan dari `public/style.css` lokal Anda -> Save.

5. Buat file `script.js`:
   ```bash
   nano /var/www/html/script.js
   ```
   *Copy-Paste* seluruh kodingan dari `public/script.js` lokal Anda -> Save.

6. **PERHATIAN PADA SCRIPT.JS:**
   Jika Node.js backend Anda (server.js) tetap hidup di laptop lokal (`localhost`), sementara Frontend ditaruh di VM, Anda harus memastikan `API_URL` di `script.js` mengarah ke Public IP / url tunneling seperti ngrok. Untuk tugas ini, sebaiknya API_URL di `script.js` VM diubah ke IP Publik tempat Node.js berada, atau biarkan tetap mengarah ke server jika Node.js juga di-deploy bersamanya. Jika deploy fullstack, langkah termudah adalah menjalankan Node.js di dalam screen VM.

7. Restart Web Server Nginx di terminal VM:
   ```bash
   sudo systemctl restart nginx
   ```
8. Buka Browser, paste **External IP** dari VM Anda (misal `http://34.123.45.67`). Frontend Aplikasi Notes Anda akan langsung muncul! 🎉

📸 **SCREENSHOT TAHAP 3:**
- Frontend "Aplikasi Notes - Premium" diakses via URL `http://IP-VM-ANDA`.
- Pamerkan desain memukau dari Glassmorphism-nya!

---

💡 **Selesai!** 
Anda kini sudah membuktikan seluruh pipeline: Local Dev -> Export SQL -> SSH VM Setup -> Import DB GCP -> Deploy Web Server Nginx. Jangan lupa compile screenshot-screenshot tersebut dalam satu file PDF `NIM_Tugas2.pdf` Anda. Semoga sukses!
