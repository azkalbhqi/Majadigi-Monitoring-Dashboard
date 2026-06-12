# 📊 Majadigi Monitoring System Documentation

Dokumen ini menjelaskan arsitektur sistem pemantauan (telemetry), desain antarmuka dashboard, sistem keamanan, serta panduan pengujian unit/integrasi untuk portal administratif **Majadigi Monitoring Web**.

---

## 🗺️ Arsitektur Telemetri & Alur Data

Sistem monitoring Majadigi mengadopsi model **Push-Pull Telemetry** yang meminimalisir beban database PostgreSQL dengan menyimpan log lalu lintas jangka pendek langsung di dalam memori server backend (RAM) menggunakan metode *sliding window* berukuran maksimal 1000 data request terakhir.

### 1. Diagram Alur Kerja Interceptor Metrik

```mermaid
flowchart TD
    Request["📥 HTTP Request Masuk (Client/Mobile)"] --> Interceptor["⚙️ Traffic Interceptor (Middleware app.js)"]
    
    subgraph Backend_Server ["Node.js Express Backend"]
        Interceptor --> StartTime["⏱️ Catat waktu mulai (hrtime)"]
        StartTime --> RouteHandler["💡 Proses Route Handler (Controller & DB Query)"]
        RouteHandler --> Response["📤 Kirim Response ke Client"]
        Response --> EndTime["⏱️ Hitung selisih latensi (milidetik)"]
        EndTime --> LogSave["💾 Simpan detail log ke Memory Cache (Sliding Window: Max 1000)"]
    end
    
    subgraph Admin_Dashboard ["Next.js Monitoring App"]
        DashboardPoll["🔄 Polling API (/monitoring/*) Setiap 5 Detik"]
        DashboardPoll --> AuthVerify["🔒 Verifikasi JWT & Role ADMIN"]
        AuthVerify --> DashboardRender["📈 Visualisasikan data dalam Tab Analytics"]
    end
    
    LogSave -.-> DashboardPoll
```

---

### 2. Alur Polling Telemetri Frontend

Dashboard monitoring meminimalkan overhead koneksi dengan hanya melakukan pemanggilan API (*polling*) sesuai dengan tab yang sedang aktif diakses oleh administrator:

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Administrator
    participant Dashboard as Next.js Dashboard
    participant API as Vercel Backend (/monitoring/*)
    
    Admin->>Dashboard: Akses Halaman Dashboard (Authorized)
    Dashboard->>API: GET /monitoring/summary (Overview data)
    API-->>Dashboard: Return data status database, latency, & status external API
    Dashboard->>Dashboard: Render Ringkasan Utama
    
    Note over Dashboard: Polling data Overview berjalan setiap 5 detik
    
    Admin->>Dashboard: Ketuk Tab "Traffic Logs"
    Dashboard->>API: GET /monitoring/traffic
    API-->>Dashboard: Return percentile latency, status codes, & list request
    Dashboard->>Dashboard: Render grafik SVG & tabel log langsung
    
    Note over Dashboard: Polling tab Traffic berjalan setiap 5 detik
    
    Admin->>Dashboard: Ketuk Tab "Database Stats"
    Dashboard->>API: GET /monitoring/admin-metrics
    API-->>Dashboard: Return statistik registrasi rumah sakit & skrining TBC
    Dashboard->>Dashboard: Render diagram status registrasi
    
    Note over Dashboard: Polling tab Database berjalan setiap 10 detik
```

---
## 📈 Tab Utama & Metrik Pemantauan

Dashboard monitoring terbagi menjadi empat panel utama yang menyajikan sudut pandang operasional yang berbeda:

### 1. Panel Overview (Ikhtisar Sistem)
Menyajikan status kesehatan sistem secara menyeluruh dalam satu halaman cepat:
*   **API Traffic Metrics**: Menampilkan total volume request yang diterima, tingkat kesalahan rata-rata (*error rate*), dan rata-rata waktu respons (*latency*).
*   **External Service Health Status**: Melacak ketersediaan koneksi internet (*ping latency* & status UP/DOWN) dari backend ke API pihak ketiga eksternal seperti:
    *   *Jatim Open Data API*
    *   *TransJatim Transit API*
    *   *RSUD Dr. Soetomo Public API*
*   **Database Connectivity**: Memantau konektivitas server Express.js ke database PostgreSQL di Supabase Cloud.

### 2. Panel Traffic Logs (Lalu Lintas API)
Panel analisis mendalam lalu lintas jaringan server secara realtime:
*   **Hourly Request Volume**: Grafik interaktif berbasis SVG yang merender fluktuasi jumlah request per jam dalam 24 jam terakhir.
*   **Latency Percentiles**: Ringkasan performa pemrosesan server dalam persentil Min, Max, Median, dan P99 (respons terlambat).
*   **HTTP Methods & Status Distribution**: Diagram grafis persentase metode HTTP (GET, POST, PUT, DELETE) serta pengelompokan HTTP status code (2xx, 3xx, 4xx, 5xx).
*   **Live Request Feed**: Tabel log realtime yang melacak 100 aktivitas request terakhir secara transparan (URL, Status, Latensi, Metode, dan Timestamp).

### 3. Panel System Load (Metrik Server Host)
Menampilkan beban penggunaan sumber daya infrastruktur server:
*   **OS Metadata**: Informasi platform host, arsitektur CPU, nama host, dan waktu aktif server (*uptime*).
*   **RAM & Process Memory**: Persentase pemakaian RAM fisik host beserta alokasi memori heap internal dari proses Node.js.
*   **CPU average Load**: Tingkat kepadatan antrean proses CPU dalam interval 1 menit, 5 menit, dan 15 menit terakhir.

### 4. Panel Database Stats (Telemetri Bisnis)
Menyajikan visualisasi ringkasan data yang tersimpan di database PostgreSQL:
*   **User Registration Growth**: Statistik jumlah pendaftaran pengguna baru di aplikasi Majadigi dalam kurun 24 jam, 7 hari, dan 30 hari terakhir.
*   **Hospital Online Registration**: Rekapitulasi jumlah pasien yang mendaftar secara online di RSUD Dr. Soetomo, RSUD Haji, RSUD Karsa Husada, RSUD Dr. Saiful Anwar, dan RSUD Daha Husada yang dikelompokkan berdasarkan status persetujuan (*Pending*, *Approved*, *Rejected*).
*   **Tuberculosis (TBC) Screening**: Distribusi tingkat risiko kesehatan pengguna (*High Risk*, *Medium Risk*, *Low Risk*) berdasarkan hasil pengisian kuesioner skrining mandiri TBC di superapp.

---

## 🔒 Sistem Keamanan & Hak Akses (RBAC)

1.  **JSON Web Token (JWT)**: Semua panggilan ke endpoint `/monitoring/*` di backend memerlukan header `Authorization: Bearer <JWT_TOKEN>`.
2.  **Role Guard**: Backend middleware memvalidasi peran pengguna dari klaim JWT. Akses akan ditolak dengan kode respons `403 Forbidden` jika `role` pengguna bukan `ADMIN`.
3.  **Client-Side Guard**: Halaman dashboard Next.js (`/dashboard`) secara ketat memeriksa keberadaan token admin di `localStorage` pada siklus *component mount*. Jika tidak ditemukan, pengguna langsung dilempar kembali ke halaman `/login`.
---
## 🧪 Panduan Menjalankan Pengujian Unit & Integrasi

Aplikasi monitoring ini telah dilengkapi dengan framework **Vitest** dan **React Testing Library** untuk menguji keandalan komponen UI, fungsionalitas form login, validasi autentikasi, serta guard perutean halaman dashboard.

### 1. Instalasi Pustaka Pengujian (Dev Dependencies)
Jika Anda baru pertama kali mengatur pengujian di komputer lokal, jalankan perintah berikut di folder `majadigi-monitoring` untuk menginstal Vitest, JSDOM, dan Testing Library:
```bash
npm install -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/dom vite-tsconfig-paths @testing-library/jest-dom --legacy-peer-deps
```
### 2. Eksekusi Pengujian
Menjalankan seluruh rangkaian uji (*test suite*) satu kali untuk pelaporan:
```bash
npm run test
```

Menjalankan pengujian dalam mode pengawasan (*watch mode*) yang secara otomatis memantau perubahan file kode dan menjalankan ulang tes yang terpengaruh:
```bash
npm run test:watch
```

### 3. File Test yang Tersedia
*   **`test/login.test.tsx`**: Menguji rendering halaman login, pemantauan status kesehatan backend (Online/Offline), validasi input NIK/Email & Password kosong, pemblokiran login untuk pengguna non-ADMIN, serta penyimpanan token ke lokal storage saat login admin sukses.
*   **`test/dashboard.test.tsx`**: Menguji pengamanan dashboard (harus me-redirect ke login jika token kosong), pemanggilan metrik overview server saat inisialisasi awal, navigasi tab interaktif, serta penghapusan kredensial saat tombol logout ditekan.
