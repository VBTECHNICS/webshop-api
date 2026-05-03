# Webshop API met API-key beveiliging

## Installeren

```bash
npm install
cp .env.example .env
npm run dev
```

## Belangrijk

In `.env` staat je geheime sleutel:

```env
API_KEY=verander-mij-in-een-sterke-geheime-sleutel
```

Gebruik een eigen sterke sleutel.

## Test zonder API-key

```bash
curl http://localhost:3000/api/products
```

Je krijgt:

```json
{"error":"Unauthorized","message":"Geldige x-api-key header ontbreekt"}
```

## Test met API-key

```bash
curl http://localhost:3000/api/products \
-H "x-api-key: verander-mij-in-een-sterke-geheime-sleutel"
```

## Product toevoegen

```bash
curl -X POST http://localhost:3000/api/products \
-H "Content-Type: application/json" \
-H "x-api-key: verander-mij-in-een-sterke-geheime-sleutel" \
-d '{"name":"Test product","price":19.99,"stock":10}'
```

## Producten bekijken

```bash
curl http://localhost:3000/api/products \
-H "x-api-key: verander-mij-in-een-sterke-geheime-sleutel"
```

## Order aanmaken

```bash
curl -X POST http://localhost:3000/api/orders \
-H "Content-Type: application/json" \
-H "x-api-key: verander-mij-in-een-sterke-geheime-sleutel" \
-d '{"product_id":1,"quantity":2}'
```
