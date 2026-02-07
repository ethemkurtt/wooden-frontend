# Wooden Frontend

React + Vite + Mantine UI e-ticaret frontend uygulaması.

## Kurulum

```bash
npm install
```

## Ortam Değişkenleri

Geliştirme: Vite proxy kullanır, `.env` gerekmez.

Production'da backend ayrı deploy edildiyse `.env` oluşturun:

```
VITE_API_URL=https://api.example.com/api
```

## Çalıştırma

```bash
# Geliştirme (Backend localhost:5000'de çalışıyor olmalı)
npm run dev

# Build
npm run build

# Preview
npm run preview
```

## Not

Backend API `wooden-backend` repo'sunda ayrı tutulur. Geliştirme ortamında Vite proxy backend'i lokal olarak yönlendirir.
