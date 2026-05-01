# Esquema de Google Sheets - ULTRA Fase 2

Este documento define la estructura del Google Sheet usado como fuente de verdad del negocio. La arquitectura no cambia: n8n consulta Google Sheets, Gemini recibe solo datos publicos de cotizacion y Postgres queda para logs tecnicos.

## Reglas Generales

- La fila 1 de cada hoja debe contener los headers.
- Headers sin tildes.
- No combinar celdas.
- No borrar filas historicas de `Pedidos`, `Clientes` ni `ChatLogs`.
- Usar valores booleanos como `si` / `no`.
- Usar texto sin tildes en categorias, estados, booleanos y valores controlados.
- No inventar precios: si falta costo, margen o precio final, el producto debe escalar a Francisco.
- Las hojas calculadas deben protegerse para evitar edicion manual accidental.
- Gemini nunca debe recibir costos internos, margenes, formulas ni proveedores.

## Hojas Requeridas

### 1. Catalogo

Catalogo maestro de productos y variantes. Mantiene datos comerciales, tiempos, preguntas y banderas de cotizacion.

Headers:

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

Reglas:

- `id_producto` debe ser unico y estable.
- `tiene_precio=si` solo cuando existe precio suficiente para cotizar.
- `tiene_precio=no` o `tiene_precio=pendiente` obliga `cotizable_por_bot=no` y `requiere_francisco=si`.
- `tiempo_total_estimado_dias_habiles` debe ser la suma de diseno y produccion.

### 2. Insumos

Hoja editable por Francisco. Contiene costos internos de materiales, proveedores o servicios base.

Headers:

```text
id_insumo
nombre_insumo
unidad
costo_unitario
proveedor
fecha_actualizacion
observaciones
activo
```

Reglas:

- Francisco puede editar `costo_unitario`, `proveedor`, `fecha_actualizacion`, `observaciones` y `activo`.
- Esta hoja no debe enviarse a Gemini.

### 3. ReglasPrecio

Hoja editable por Francisco. Define como calcular precio final por producto.

Headers:

```text
id_producto
id_insumo_principal
costo_proveedor
costo_diseno
costo_mano_obra
porcentaje_desperdicio
margen_utilidad
redondeo
precio_minimo
formula_tipo
activo
```

Reglas:

- `id_producto` debe existir en `Catalogo`.
- `id_insumo_principal` debe existir en `Insumos` cuando aplique.
- `margen_utilidad` y `porcentaje_desperdicio` son datos internos.
- Esta hoja no debe enviarse a Gemini.

### 4. PreciosCalculados

Hoja calculada con formulas. Combina `Catalogo`, `Insumos` y `ReglasPrecio` para calcular precios finales.

Headers sugeridos:

```text
id_producto
categoria
producto
variante
costo_total
margen_utilidad
precio_calculado
precio_final
formula_tipo
estado_calculo
observaciones
activo
```

Reglas:

- No editar manualmente.
- Proteger toda la hoja salvo que se este corrigiendo una formula.
- Si faltan costos o reglas, `estado_calculo` debe indicar pendiente y el producto no debe pasar como cotizable.

### 5. Catalogo_Publico

Hoja publica para n8n y Gemini. Debe ocultar costos internos, proveedores y margenes.

Headers:

```text
id_producto
categoria
producto
variante
descripcion
medida_base
cantidad_minima
cantidad_maxima_recomendada
precio_final
tiempo_total_estimado_dias_habiles
cotizable_por_bot
requiere_francisco
preguntas_necesarias
observaciones
activo
```

Reglas:

- n8n debe leer esta hoja para construir el contexto de Gemini.
- Gemini solo debe ver productos activos.
- Si `precio_final` esta vacio, `cotizable_por_bot` debe ser `no`.
- Si `requiere_francisco=si`, el bot no calcula ni confirma precio automaticamente.

### 6. Estados

Catalogo de estados permitidos para solicitudes y pedidos.

Headers:

```text
tipo
estado
descripcion
activo
```

Estados sugeridos para pedidos:

- `recopilando_informacion`
- `pendiente_francisco`
- `cotizacion_preliminar`
- `confirmado`
- `en_diseno`
- `pendiente_aprobacion`
- `en_produccion`
- `listo_entrega`
- `entregado`
- `cancelado`

### 7. Pedidos

Solicitudes y pedidos comerciales visibles para operacion.

Headers:

```text
id_pedido
id_cliente
telefono
fecha_inicio
fecha_aprobacion
estado
intencion
resumen
total_calculado
anticipo_pagado
fecha_entrega_estimada
observaciones
```

### 8. Clientes

Informacion basica y de contacto del cliente.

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

### 9. ChatLogs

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

### 10. Configuracion

Variables de control leidas por n8n.

Headers:

```text
clave
valor
descripcion
```

## Hojas Que Deben Protegerse

- `PreciosCalculados`: proteger completa.
- `Catalogo_Publico`: proteger completa porque debe salir de formulas.
- `Pedidos`: proteger columnas calculadas como `total_calculado` y `fecha_entrega_estimada`.
- `ChatLogs`: proteger contra edicion manual.
- `Configuracion`: proteger salvo celdas autorizadas.

## Hoja Que Debe Leer n8n Para Gemini

n8n debe leer `Catalogo_Publico`, no `Insumos`, no `ReglasPrecio` y no `PreciosCalculados`.
