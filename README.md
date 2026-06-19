# EventKu - 1 Server Side + 2 Client Terpisah

Project ini sudah dipisah menjadi 3 bagian agar konsep **1 server-side + 2 client** terlihat jelas.

## Struktur Project

```text
eventku-separated/
├── server/              # Server-side / Backend API utama
├── client-mahasiswa/    # Client 1 untuk mahasiswa
└── client-admin/        # Client 2 untuk admin/panitia
```

## Port Aplikasi

```text
Server API        : http://localhost:3000/api
Client Mahasiswa : http://localhost:3001
Client Admin     : http://localhost:3002
```

## Cara Menjalankan

### 1. Install dependency server

Buka CMD di folder `eventku-separated/server`, lalu jalankan:

```bash
npm install
```

Client mahasiswa dan client admin tidak membutuhkan install dependency tambahan karena memakai static server bawaan Node.js.

### 2. Jalankan 3 terminal

Terminal 1:

```bash
cd server
npm start
```

Terminal 2:

```bash
cd client-mahasiswa
npm start
```

Terminal 3:

```bash
cd client-admin
npm start
```

Atau di Windows bisa klik file:

```text
START_EVENTKU.bat
```

## Akun Demo

### Admin

```text
username: admin
password: admin123
```

### Mahasiswa

```text
username: mahasiswa
password: mahasiswa123
```

## Penjelasan Arsitektur

Aplikasi EventKu memiliki satu server-side berbasis Node.js Express yang berjalan pada port 3000 sebagai penyedia API utama. Server ini digunakan oleh dua client terpisah, yaitu client mahasiswa pada port 3001 dan client admin pada port 3002. Kedua client mengakses endpoint API yang sama melalui `http://localhost:3000/api`.

Di sisi server, fitur aplikasi dipisahkan menjadi beberapa service:

```text
Auth Service
Event Service
Registration Service
Attendance Service
```

Dengan pembagian ini, aplikasi sudah mencakup konsep **1 server-side + 2 client** dan arsitektur microservice sederhana.
