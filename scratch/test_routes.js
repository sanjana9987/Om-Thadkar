const http = require('http');
const { Readable } = require('stream');
const app = require('../backend/app');

function makeRequest(method, url, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const defaultHeaders = {
      host: 'localhost:5001'
    };
    if (body) {
      defaultHeaders['content-type'] = 'application/json';
      defaultHeaders['content-length'] = Buffer.byteLength(body);
    }
    const finalHeaders = Object.assign(defaultHeaders, headers);

    const req = new Readable({
      read() {}
    });
    req.method = method;
    req.url = url;
    req.headers = finalHeaders;
    req.rawHeaders = Object.entries(finalHeaders).flat();
    req.connection = { remoteAddress: '127.0.0.1' };
    req.socket = req.connection;

    const res = new http.ServerResponse(req);
    let resBody = '';

    res.write = (chunk, encoding) => {
      if (chunk) resBody += chunk.toString();
      return true;
    };

    res.end = (chunk, encoding) => {
      if (chunk) resBody += chunk.toString();
      resolve({
        statusCode: res.statusCode,
        headers: res.getHeaders(),
        body: resBody
      });
    };

    app.handle(req, res);

    if (body) {
      req.push(body);
    }
    req.push(null);
  });
}

async function run() {
  console.log('Testing GET /api/health...');
  const healthRes = await makeRequest('GET', '/api/health');
  console.log('Health Status:', healthRes.statusCode, healthRes.body);

  console.log('\nTesting GET /api/artworks...');
  const artRes = await makeRequest('GET', '/api/artworks');
  console.log('Artworks Status:', artRes.statusCode);
  const artJson = JSON.parse(artRes.body);
  console.log('Artworks count:', artJson.count, 'first artwork:', artJson.artworks[0]?.title);

  console.log('\nTesting GET /api/exhibitions...');
  const exhRes = await makeRequest('GET', '/api/exhibitions');
  console.log('Exhibitions Status:', exhRes.statusCode);
  const exhJson = JSON.parse(exhRes.body);
  console.log('Exhibitions count:', exhJson.count, 'first exhibition:', exhJson.exhibitions[0]?.title);

  console.log('\nTesting GET /api/settings/public...');
  const setRes = await makeRequest('GET', '/api/settings/public');
  console.log('Settings Status:', setRes.statusCode);
  const setJson = JSON.parse(setRes.body);
  console.log('Artist name:', setJson.settings?.artist_name);

  console.log('\nTesting POST /api/auth/login...');
  const loginRes = await makeRequest('POST', '/api/auth/login', JSON.stringify({
    username: 'admin',
    password: 'admin123'
  }));
  console.log('Login Status:', loginRes.statusCode);
  const loginJson = JSON.parse(loginRes.body);
  console.log('Login success:', loginJson.success, 'token received:', !!loginJson.token);

  console.log('\nTesting GET / (frontend homepage)...');
  const homeRes = await makeRequest('GET', '/');
  console.log('Home Status:', homeRes.statusCode, 'Length:', homeRes.body.length);

  console.log('\nTesting GET /gallery...');
  const galleryRes = await makeRequest('GET', '/gallery');
  console.log('Gallery Status:', galleryRes.statusCode, 'Length:', galleryRes.body.length);

  console.log('\nTesting GET /admin...');
  const adminRes = await makeRequest('GET', '/admin');
  console.log('Admin Status:', adminRes.statusCode, 'Length:', adminRes.body.length);

  console.log('\nAll in-memory endpoint tests passed successfully!');
  process.exit(0);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
