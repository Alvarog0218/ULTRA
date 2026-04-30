# Esquema de Google Sheets (ULTRA V1)

Este documento describe la estructura obligatoria de las hojas de Google Sheets para el funcionamiento de la V1 del bot de Ultra. 

## Reglas Generales
- Headers en la Fila 1 (primera fila).
- **HEADERS SIN TILDES**.
- No combinar celdas en las filas de datos ni headers.
- No borrar filas de datos historicos.
- Usar estados estandarizados en las columnas correspondientes.
- Cada Cliente, Solicitud, Item y Pedido debe tener un ID unico (generado por n8n o formulas).
- Si un cliente pide varios productos en una sola interaccion, se generan varios "ItemsSolicitud".

---

## 1. Clientes
Almacena informacion basica y de contacto del cliente.

- `IdCliente` (Unique, Ej: C-001)
- `Telefono` (Con codigo de pais, Ej: 573001234567)
- `Nombre` 
- `Empresa`
- `Email`
- `FechaRegistro`

## 2. Solicitudes
Representa un "carrito de compras" o interaccion donde el cliente pide cotizar o comprar algo.

- `IdSolicitud` (Unique, Ej: S-001)
- `IdCliente` (Referencia a Clientes)
- `FechaInicio`
- `Estado` (Ej: recopilando_informacion, cotizando, confirmado, cancelado)
- `Observaciones`

## 3. ItemsSolicitud
Desglose de cada producto o servicio que el cliente pidio dentro de una Solicitud.

- `IdItem` (Unique, Ej: I-001)
- `IdSolicitud` (Referencia a Solicitudes)
- `Producto` (Ej: tarjetas de presentacion, pendon)
- `Categoria` (Ej: papeleria_corporativa, gran_formato)
- `Cantidad`
- `DatosFaltantes` (Campos que la IA aun necesita preguntar)
- `Especificaciones` (JSON o texto con medidas, colores, etc)

## 4. Pedidos
Una Solicitud confirmada se convierte en un Pedido (orden de produccion).

- `IdPedido` (Unique, Ej: P-001)
- `IdSolicitud` (Referencia a Solicitudes)
- `FechaAprobacion`
- `TotalCalculado`
- `AnticipoPagado`
- `EstadoProduccion` (Ej: en_diseno, en_impresion, listo_entrega)
- `FechaEntregaEstimada`

## 5. Catalogo
Lista de productos, servicios y precios base. Ayuda a la IA a cotizar.

- `IdProducto`
- `Nombre`
- `Categoria`
- `PrecioBase`
- `UnidadMedida`
- `RequiereDiseno` (SI / NO)

## 6. Estados
Diccionario de estados validos en la base de datos (para Solicitudes y Pedidos).

- `Entidad` (Solicitud / Pedido)
- `NombreEstado`
- `Descripcion`

## 7. ChatLogs
Backup simple de mensajes procesados, complementario a Postgres (opcional pero util para auditoria no-tecnica).

- `MessageId`
- `Telefono`
- `Actor` (cliente / bot / admin)
- `Mensaje`
- `IntentDetectado`
- `Timestamp`

## 8. Configuracion
Variables de control del sistema leidas por n8n.

- `Clave`
- `Valor`
- `Descripcion`
