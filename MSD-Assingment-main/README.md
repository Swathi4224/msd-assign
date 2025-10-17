# Products API

Simple Express.js API that manages products stored locally in `products.json`.

Endpoints:
- GET /products — return all products
- GET /products/instock — return products where inStock is true
- POST /products — create product. Body: { name: string, price: number, inStock: boolean }
- PUT /products/:id — update product fields
- DELETE /products/:id — delete product

Run:

```powershell
npm install
npm start
```

Data is stored in `products.json` in the project root. The API uses Node.js built-in `fs` module; no external database required.

Quick test commands (PowerShell):

```powershell
# GET all products
Invoke-RestMethod -Uri http://localhost:3000/products -UseBasicParsing | ConvertTo-Json -Depth 5

# GET in-stock products
Invoke-RestMethod -Uri http://localhost:3000/products/instock -UseBasicParsing | ConvertTo-Json -Depth 5

# POST create product
Invoke-RestMethod -Method POST -Uri http://localhost:3000/products -Body (ConvertTo-Json @{name='Keyboard'; price=1500; inStock=$true}) -ContentType 'application/json' | ConvertTo-Json -Depth 5

# PUT update product (id 1 example)
Invoke-RestMethod -Method PUT -Uri http://localhost:3000/products/1 -Body (ConvertTo-Json @{price=62000; inStock=$true}) -ContentType 'application/json' | ConvertTo-Json -Depth 5

# DELETE product (id 2 example)
Invoke-RestMethod -Method DELETE -Uri http://localhost:3000/products/2 -UseBasicParsing | ConvertTo-Json -Depth 5
```
