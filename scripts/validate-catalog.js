const fs = require('fs');
const path = require('path');

const catalogPath = path.join(__dirname, '..', 'data', 'catalogo_inicial.csv');

const requiredHeaders = [
  'id_producto',
  'categoria',
  'producto',
  'variante',
  'descripcion',
  'medida_base',
  'material',
  'cantidad_minima',
  'cantidad_maxima_recomendada',
  'incremento_cantidad',
  'cantidades_estandar',
  'precio_base',
  'precio_unitario',
  'tiene_precio',
  'tiempo_diseno_dias_habiles',
  'tiempo_produccion_dias_habiles',
  'tiempo_total_estimado_dias_habiles',
  'incluye_diseno',
  'requiere_archivo',
  'cotizable_por_bot',
  'requiere_francisco',
  'preguntas_necesarias',
  'observaciones',
  'activo'
];

function parseCsv(text) {
  const rows = [];
  let row = [];
  let value = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const next = text[i + 1];

    if (char === '"' && inQuotes && next === '"') {
      value += '"';
      i += 1;
      continue;
    }

    if (char === '"') {
      inQuotes = !inQuotes;
      continue;
    }

    if (char === ',' && !inQuotes) {
      row.push(value);
      value = '';
      continue;
    }

    if ((char === '\n' || char === '\r') && !inQuotes) {
      if (char === '\r' && next === '\n') {
        i += 1;
      }
      row.push(value);
      if (row.some((cell) => cell.length > 0)) {
        rows.push(row);
      }
      row = [];
      value = '';
      continue;
    }

    value += char;
  }

  if (value.length > 0 || row.length > 0) {
    row.push(value);
    if (row.some((cell) => cell.length > 0)) {
      rows.push(row);
    }
  }

  return rows;
}

function isNumber(value) {
  return value !== '' && Number.isFinite(Number(value));
}

function hasPrice(record) {
  return Boolean(record.precio_final || record.precio_base || record.precio_unitario);
}

function label(row) {
  return `${row.id_producto || 'sin_id'} (${row.producto || 'sin_producto'} / ${row.variante || 'sin_variante'})`;
}

function main() {
  const errors = [];
  const text = fs.readFileSync(catalogPath, 'utf8').replace(/^\uFEFF/, '');
  const rows = parseCsv(text);

  if (rows.length < 2) {
    errors.push('El catalogo no tiene filas de datos.');
  }

  const headers = rows[0] || [];
  const expected = requiredHeaders.join(',');
  const actual = headers.join(',');

  if (actual !== expected) {
    errors.push(`Headers invalidos. Esperado: ${expected}`);
  }

  const records = rows.slice(1).map((cells, index) => {
    const record = { __line: index + 2 };
    headers.forEach((header, columnIndex) => {
      record[header] = (cells[columnIndex] || '').trim();
    });

    if (cells.length !== headers.length) {
      errors.push(`Linea ${record.__line}: columnas esperadas ${headers.length}, recibidas ${cells.length}.`);
    }

    return record;
  });

  const ids = new Set();

  for (const record of records) {
    const prefix = `Linea ${record.__line}: ${label(record)}:`;

    if (!record.id_producto) {
      errors.push(`${prefix} id_producto no puede estar vacio.`);
    } else if (ids.has(record.id_producto)) {
      errors.push(`${prefix} id_producto duplicado.`);
    } else {
      ids.add(record.id_producto);
    }

    if (!record.categoria) errors.push(`${prefix} categoria no puede estar vacia.`);
    if (!record.producto) errors.push(`${prefix} producto no puede estar vacio.`);
    if (!record.variante) errors.push(`${prefix} variante no puede estar vacia.`);

    if (!['si', 'no'].includes(record.activo)) {
      errors.push(`${prefix} activo debe ser si/no.`);
    }

    if (record.activo === 'si') {
      if (!record.categoria) errors.push(`${prefix} producto activo debe tener categoria.`);
      if (!record.producto) errors.push(`${prefix} producto activo debe tener producto.`);
      if (!record.variante) errors.push(`${prefix} producto activo debe tener variante.`);
    }

    if (record.cotizable_por_bot === 'si' && record.tiene_precio && record.tiene_precio !== 'si') {
      errors.push(`${prefix} si cotizable_por_bot=si entonces tiene_precio debe ser si.`);
    }

    if (record.cotizable_por_bot === 'si' && !hasPrice(record)) {
      errors.push(`${prefix} no debe haber productos cotizables sin precio_final, precio_base o precio_unitario.`);
    }

    if ((record.tiene_precio === 'no' || record.tiene_precio === 'pendiente') && record.requiere_francisco !== 'si') {
      errors.push(`${prefix} si tiene_precio=no o pendiente entonces requiere_francisco debe ser si.`);
    }

    if (record.requiere_francisco === 'si' && record.cotizable_por_bot === 'si') {
      errors.push(`${prefix} si requiere_francisco=si no se cotiza automaticamente.`);
    }

    if (!isNumber(record.cantidad_minima)) {
      errors.push(`${prefix} cantidad_minima debe ser numerica.`);
    }

    if (!isNumber(record.tiempo_diseno_dias_habiles)) {
      errors.push(`${prefix} tiempo_diseno_dias_habiles debe ser numerico.`);
    }

    if (!isNumber(record.tiempo_produccion_dias_habiles)) {
      errors.push(`${prefix} tiempo_produccion_dias_habiles debe ser numerico.`);
    }

    if (isNumber(record.tiempo_diseno_dias_habiles) && isNumber(record.tiempo_produccion_dias_habiles)) {
      const total = Number(record.tiempo_diseno_dias_habiles) + Number(record.tiempo_produccion_dias_habiles);
      if (Number(record.tiempo_total_estimado_dias_habiles) !== total) {
        errors.push(`${prefix} tiempo_total_estimado_dias_habiles debe ser ${total}.`);
      }
    }

    if (!['si', 'no'].includes(record.cotizable_por_bot)) errors.push(`${prefix} cotizable_por_bot debe ser si/no.`);
    if (!['si', 'no'].includes(record.requiere_francisco)) errors.push(`${prefix} requiere_francisco debe ser si/no.`);
  }

  const cotizables = records.filter((record) => record.cotizable_por_bot === 'si');
  const escalan = records.filter((record) => record.requiere_francisco === 'si');
  const pendientes = records.filter((record) => record.tiene_precio === 'pendiente');

  if (errors.length > 0) {
    console.error('Catalogo invalido.');
    for (const error of errors) {
      console.error(`- ${error}`);
    }
    process.exit(1);
  }

  console.log('Catalogo valido.');
  console.log(`Filas validadas: ${records.length}`);
  console.log(`Productos cotizables por bot: ${cotizables.length}`);
  console.log(`Productos que escalan a Francisco: ${escalan.length}`);
  console.log(`Pendientes de precio para Francisco: ${pendientes.length}`);

  if (cotizables.length > 0) {
    console.log(`Cotizables: ${cotizables.map(label).join('; ')}`);
  }

  if (pendientes.length > 0) {
    console.log(`Pendientes: ${pendientes.map(label).join('; ')}`);
  }
}

main();
