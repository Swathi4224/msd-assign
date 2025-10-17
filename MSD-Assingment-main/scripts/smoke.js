const http = require('http');

function request(method, path, body) {
  return new Promise((resolve, reject) => {
    const data = body ? Buffer.from(JSON.stringify(body)) : null;
    const req = http.request({
      hostname: 'localhost',
      port: 3000,
      path,
      method,
      headers: data ? { 'Content-Type': 'application/json', 'Content-Length': data.length } : {}
    }, res => {
      let chunks = '';
      res.on('data', c => chunks += c);
      res.on('end', () => {
        try {
          const parsed = chunks ? JSON.parse(chunks) : null;
          resolve({ status: res.statusCode, body: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, body: chunks });
        }
      });
    });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

(async () => {
  try {
    console.log('GET /products');
    console.log(await request('GET', '/products'));

    console.log('POST /products');
    const created = await request('POST', '/products', { name: 'Keyboard', price: 1500, inStock: true });
    console.log(created);
    const id = created.body && created.body.id;
    if (!id) throw new Error('No id returned from POST');

    console.log('PUT /products/' + id);
    console.log(await request('PUT', `/products/${id}`, { price: 1600, inStock: false }));

    console.log('GET /products/instock');
    console.log(await request('GET', '/products/instock'));

    console.log('DELETE /products/' + id);
    console.log(await request('DELETE', `/products/${id}`));

    process.exit(0);
  } catch (err) {
    console.error('Smoke test failed:', err);
    process.exit(1);
  }
})();
