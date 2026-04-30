# Esquema de Google Sheets - ULTRA V1

Este documento define la estructura obligatoria del Google Sheet usado como fuente de verdad del negocio en V1.

## Reglas Generales

- La fila 1 de cada hoja debe contener los headers.
- Headers sin tildes.
- No combinar celdas.
- No borrar filas historicas.
- Usar valores booleanos como `si` / `no`.
- Usar texto sin tildes en categorias, estados, booleanos y valores controlados.
- Los mensajes al cliente pueden usar tildes, pero los datos estructurados deben mantenerse normalizados.
- Si un cliente pide varios productos en una sola conversacion, se generan varios items o solicitudes segun la logica del workflow.

## Hojas Requeridas

### 1. Clientes

Almacena informacion basica y de contacto del cliente.

Headers:

```text
id_cliente
telefono
nombre
empresa
email
fecha_registro
tipo_cliente
observaciones
activo
```

### 2. Solicitudes

Representa una interaccion de cotizacion o compra.

Headers:

```text
id_solicitud
id_cliente
telefono
fecha_inicio
estado
intencion
resumen
observaciones
```

Estados sugeridos:

- `recopilando_informacion`
- `pendiente_francisco`
- `cotizacion_preliminar`
- `confirmado`
- `cancelado`

### 3. ItemsSolicitud

Desglose de productos solicitados dentro de una solicitud.

Headers:

```text
id_item
id_solicitud
id_producto
categoria
producto
variante
cantidad
datos_faltantes
especificaciones
requiere_francisco
estado
```

### 4. Pedidos

Una solicitud confirmada se convierte en pedido.

Headers:

```text
id_pedido
id_solicitud
id_cliente
telefono
fecha_aprobacion
total_calculado
anticipo_pagado
estado_produccion
fecha_entrega_estimada
observaciones
```

Estados sugeridos:

- `en_diseno`
- `pendiente_aprobacion`
- `en_produccion`
- `listo_entrega`
- `entregado`
- `cancelado`

### 5. Catalogo

Catalogo real de productos estandarizados de Ultra. Esta hoja es el insumo principal para que Gemini clasifique productos, pida datos faltantes y decida si puede cotizar o debe escalar a Francisco.

Headers obligatorios, en este orden:

```text
id_producto
categoria
producto
variante
descripcion
medida_base
material
cantidad_minima
cantidad_maxima_recomendada
incremento_cantidad
cantidades_estandar
precio_base
precio_unitario
tiene_precio
tiempo_diseno_dias_habiles
tiempo_produccion_dias_habiles
tiempo_total_estimado_dias_habiles
incluye_diseno
requiere_archivo
cotizable_por_bot
requiere_francisco
preguntas_necesarias
observaciones
activo
```

Reglas para `Catalogo`:

- `tiene_precio` debe ser `si` solo si Ultra ya tiene precios definidos para ese producto o variante.
- Si `tiene_precio=no`, entonces `cotizable_por_bot=no` y `requiere_francisco=si`.
- Si `requiere_francisco=si`, el bot solo recopila datos faltantes y escala.
- No inventar precios. Si no hay precio cargado, dejar `precio_base` y `precio_unitario` vacios.
- `tiempo_total_estimado_dias_habiles` debe ser la suma de diseno y produccion.
- `preguntas_necesarias` debe indicar los datos que el bot debe pedir antes de cotizar o escalar.

### 6. ChatLogs

Backup simple de mensajes procesados, complementario a Postgres.

Headers:

```text
message_id
telefono
actor
mensaje
intent_detectado
timestamp
```

### 7. Configuracion

Variables de control leidas por n8n.

Headers:

```text
clave
valor
descripcion
```
