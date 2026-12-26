# SuaraPrep

Platform latihan bicara dan simulasi *speaking* interaktif ala GoPrep dengan panggilan suara langsung (*full-duplex live call*), 6 karakter AI ekspresif, pustaka topik spesifik (**Spasial & GIS**, **Lingkungan & Iklim**, **Geografi & Wilayah**, dan **Kehidupan Sehari-hari**), serta pemancing obrolan otomatis dalam **Bahasa Indonesia** ketika pengguna terdiam.

## Fitur Utama

1. **6 Karakter AI Beragam & Tampilan Reaktif**
   - **Raka Pratama** — Analis GIS & Tata Ruang (Spasial)
   - **Dr. Nadia Kusuma** — Spesialis Lingkungan & Iklim
   - **Ardi Wijaya** — Pemandu Geografi & Wilayah
   - **Clara Bennett** — Teman Ngobrol Sehari-hari (British Natural)
   - **David Chen** — Pelatih Karier & Fluency (Australian Casual)
   - **Dr. Sarah Tan** — Penguji IELTS & Akademik

   Warna antarmuka, potret spotlight, aksen vokal, serta latar ruang telepon otomatis menyesuaikan karakter yang aktif.

2. **Panggilan Suara Langsung (Full-Duplex Live Call)**
   - Audio dua arah waktu nyata melalui WebSocket (`/ws/live`) ke **Gemini Live API (`gemini-4-live`)**.
   - Mendukung *barge-in* (memotong kalimat AI secara alami kapan saja tanpa menunggu gantian).
   - Pratinjau suara ekspresif sebelum menelepon via **Gemini TTS (`gemini-3.8-flash-lite-tts`)**.

3. **Pemancing Obrolan Otomatis dalam Bahasa Indonesia**
   - Deteksi jeda diam otomatis (dapat diatur: 6 detik, 8 detik, 12 detik, atau mati) + tombol manual **Pancing (ID)** agar obrolan tetap hidup dan suportif.

4. **24 Topik Terkurasi + Topik Bebas**
   - Spasial & GIS, Lingkungan & Iklim, Geografi & Wilayah, serta Kehidupan Sehari-hari.
   - Mendukung pindah topik di tengah panggilan (*mid-call context update*) serta mode **Telepon Santai** dan **Simulasi IELTS Part 1–3**.

5. **Evaluasi Sesi & Riwayat Lokal**
   - Laporan prediksi band (1.0–9.0) pada 4 kriteria (*Fluency & Coherence, Lexical Resource, Grammatical Range, Naturalness*), saran perbaikan kalimat, dan kosakata topik menggunakan `gemini-helium`.
   - Seluruh riwayat latihan tersimpan otomatis di `localStorage` browser.

## Menjalankan Secara Lokal / Deploy dari GitHub

Aplikasi ini memakai server Express + WebSocket (`server.ts`) agar API key tetap aman di sisi server.

```bash
# 1. Install dependensi
npm install

# 2. Salin konfigurasi environment
cp .env.example .env
# Isi GEMINI_API_KEY di dalam file .env

# 3. Jalankan mode development
npm run dev
```

Untuk build & produksi:

```bash
npm run build
NODE_ENV=production npm start
```

> **Catatan Hosting GitHub:** Repositori ini dapat langsung di-push ke GitHub dan dijalankan melalui host Node.js (seperti Render, Railway, Fly.io, atau Google Cloud Run) dengan mengisi environment variable `GEMINI_API_KEY`. GitHub Pages saja tidak dapat menjalankan WebSocket server-side secara langsung karena keterbatasan static hosting.
