const http = require('http');

const WEBHOOK_URL = process.env.N8N_WEBHOOK_URL || 'http://localhost:5678/webhook/ultra/meta';
const ADMIN_PHONE = process.env.FRANCISCO_ADMIN_PHONE || '573009999999';

const cases = [
  {
    name: 'CASO 1: CLIENTE NUEVO PIDE VARIOS PRODUCTOS',
    payload: {
      object: 'whatsapp_business_account',
      entry: [{
        id: '1234567890',
        changes: [{
          value: {
            messaging_product: 'whatsapp',
            metadata: { display_phone_number: '1234567890', phone_number_id: '1234567890' },
            contacts: [{ profile: { name: 'Cliente Mock' }, wa_id: '573001234567' }],
            messages: [{
              from: '573001234567',
              id: `wamid.mock-${Date.now()}-1`,
              timestamp: Math.floor(Date.now() / 1000).toString(),
              text: { body: 'Hola, necesito 100 tarjetas de presentación y un pendón' },
              type: 'text'
            }]
          },
          field: 'messages'
        }]
      }]
    }
  },
  {
    name: 'CASO 2: CLIENTE PREGUNTA ESTADO',
    payload: {
      object: 'whatsapp_business_account',
      entry: [{
        id: '1234567890',
        changes: [{
          value: {
            messaging_product: 'whatsapp',
            metadata: { display_phone_number: '1234567890', phone_number_id: '1234567890' },
            contacts: [{ profile: { name: 'Cliente Mock' }, wa_id: '573001234567' }],
            messages: [{
              from: '573001234567',
              id: `wamid.mock-${Date.now()}-2`,
              timestamp: Math.floor(Date.now() / 1000).toString(),
              text: { body: 'Hola, cómo va mi pedido' },
              type: 'text'
            }]
          },
          field: 'messages'
        }]
      }]
    }
  },
  {
    name: 'CASO 3: FRANCISCO ADMIN',
    payload: {
      object: 'whatsapp_business_account',
      entry: [{
        id: '1234567890',
        changes: [{
          value: {
            messaging_product: 'whatsapp',
            metadata: { display_phone_number: '1234567890', phone_number_id: '1234567890' },
            contacts: [{ profile: { name: 'Francisco Admin' }, wa_id: ADMIN_PHONE }],
            messages: [{
              from: ADMIN_PHONE,
              id: `wamid.mock-${Date.now()}-3`,
              timestamp: Math.floor(Date.now() / 1000).toString(),
              text: { body: 'Resúmeme los pedidos de hoy' },
              type: 'text'
            }]
          },
          field: 'messages'
        }]
      }]
    }
  }
];

async function runTests() {
  for (const c of cases) {
    console.log(`\n===========================================`);
    console.log(`Ejecutando ${c.name}`);
    console.log(`Enviando a ${WEBHOOK_URL}...`);
    
    try {
      const response = await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(c.payload)
      });
      
      const text = await response.text();
      console.log(`STATUS: ${response.status}`);
      console.log(`RESPONSE:`);
      try {
        console.log(JSON.stringify(JSON.parse(text), null, 2));
      } catch (e) {
        console.log(text);
      }
    } catch (err) {
      console.error(`ERROR: ${err.message}`);
    }
    
    await new Promise(r => setTimeout(r, 1000));
  }
}

// Minimal polyfill for fetch if running older Node.js (v16-)
if (typeof fetch === 'undefined') {
  global.fetch = (url, options) => new Promise((resolve, reject) => {
    const req = http.request(url, options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => resolve({
        status: res.statusCode,
        text: async () => body
      }));
    });
    req.on('error', reject);
    req.write(options.body);
    req.end();
  });
}

runTests();
