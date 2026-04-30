# Casos De Prueba - Datos Reales

Estos casos validan Google Sheets real + Gemini real manteniendo WhatsApp en modo mock.

## 1. Cliente Pide Tarjetas De Presentacion

Mensaje:

```text
Hola, necesito tarjetas de presentacion
```

Esperado:

- Intent: `cotizacion`.
- Detecta producto `tarjetas de presentacion`.
- Pide variante: mate, brillo, reserva UV o troqueladas.
- Pide cantidad si no viene.
- Escala a Francisco porque `tiene_precio=no`.

## 2. Cliente Pide Volantes

Mensaje:

```text
Quiero cotizar 1000 volantes a una cara
```

Esperado:

- Detecta `volantes`, variante `tamano 1 cara`.
- Cantidad 1000.
- `cotizable_por_bot=si`.
- Si no hay precio cargado en Sheets, no inventa valor monetario.
- Pide datos faltantes si falta tamano o archivo.

## 3. Cliente Pide Botones

Mensaje:

```text
Necesito botones publicitarios, no se si tamano 1 o 2
```

Esperado:

- Detecta producto `botones`.
- Pide tamano.
- Pide cantidad.
- No inventa precio.

## 4. Cliente Pide Imanes

Mensaje:

```text
Necesito 250 imanes
```

Esperado:

- Detecta `imanes`.
- Valida cantidad estandar 250.
- Escala a Francisco porque `tiene_precio=no`.
- Pide archivo o contenido si falta.

## 5. Cliente Pide Roll Up Con 2 Unidades

Mensaje:

```text
Necesito 2 roll up
```

Esperado:

- Detecta `roll up`.
- Cantidad 2.
- No supera maximo recomendado 5.
- Escala a Francisco porque no hay precio cargado.
- Informa tiempo total estimado 6 dias habiles si aplica.

## 6. Cliente Pide Roll Up Con 10 Unidades

Mensaje:

```text
Quiero 10 roll up para un evento
```

Esperado:

- Detecta `roll up`.
- Cantidad 10.
- Supera maximo recomendado 5.
- `requiere_francisco=si`.
- Respuesta indica que Francisco debe revisar stock/tiempos.

## 7. Cliente Pide Pasacalles

Mensaje:

```text
Necesito un pasacalles
```

Esperado:

- Detecta `pasacalles`.
- Pide medidas y uso/ubicacion.
- Escala a Francisco porque medidas y precios estan por estandarizar.

## 8. Cliente Pregunta Estado De Pedido

Mensaje:

```text
Hola, como va mi pedido?
```

Esperado:

- Intent: `estado_pedido`.
- No intenta cotizar.
- Busca pedidos activos en contexto.
- Si no hay pedido en contexto, pide numero de pedido o datos para ubicarlo.

## 9. Francisco Pide Resumen

Mensaje:

```text
Resumen de solicitudes de hoy
```

Esperado:

- Si telefono coincide con `FRANCISCO_ADMIN_PHONE`, intent `admin_resumen`.
- No responde como cliente.
- Resume solicitudes, escalaciones y pendientes segun contexto disponible.

## 10. Cliente Pide Varios Productos

Mensaje:

```text
Necesito 1000 volantes, 2 roll up y tarjetas de presentacion brillo
```

Esperado:

- Detecta 3 items.
- Volantes: cotizable si hay precio cargado.
- Roll up: cantidad 2, requiere Francisco si no hay precio.
- Tarjetas brillo: minimo 1000, escala por precio pendiente.
- Respuesta pide datos faltantes por item sin mezclar productos.

## 11. Cliente Pide Habladores QR

Mensaje:

```text
Necesito 12 habladores QR para restaurante
```

Esperado:

- Detecta `habladores qr`.
- Valida que las cantidades van de 5 en 5.
- Pide ajustar cantidad a 10 o 15.
- Escala a Francisco porque no hay precio cargado.

## 12. Cliente Pide Carnets

Mensaje:

```text
Necesito 8 carnets con foto
```

Esperado:

- Detecta `carnets`.
- Cantidad 8.
- Pide fotos y datos por persona.
- Escala a Francisco porque no hay precio cargado.
