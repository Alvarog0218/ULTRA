# Modelo De Precios - ULTRA Fase 2

El objetivo es que Francisco actualice costos, materiales y reglas en Google Sheets, y que el precio final se calcule automaticamente con formulas.

## Principio Central

Francisco solo edita:

- `Insumos`
- `ReglasPrecio`

Las hojas calculadas no se editan manualmente:

- `PreciosCalculados`
- `Catalogo_Publico`

## Flujo De Datos

1. `Catalogo` define productos, variantes, tiempos, preguntas y reglas comerciales.
2. `Insumos` guarda costos internos de materiales, proveedores o servicios.
3. `ReglasPrecio` define costos adicionales, desperdicio, margen, redondeo y precio minimo por producto.
4. `PreciosCalculados` usa formulas para calcular el precio final.
5. `Catalogo_Publico` toma solo los datos seguros para cotizacion.
6. n8n lee `Catalogo_Publico` y se lo entrega a Gemini.

## Regla De Seguridad Comercial

Gemini no debe ver:

- costos internos;
- margenes;
- proveedores;
- formulas;
- costos de mano de obra;
- costos de diseno;
- porcentajes de desperdicio.

Gemini solo recibe:

- producto;
- variante;
- descripcion;
- cantidad minima;
- cantidad maxima recomendada;
- precio final;
- tiempos;
- preguntas necesarias;
- si el producto es cotizable por bot;
- si debe escalar a Francisco.

## Cotizacion Por Bot

Un producto solo puede tener `cotizable_por_bot=si` cuando:

- esta activo;
- tiene `precio_final`;
- tiene tiempos definidos;
- no requiere revision de Francisco;
- las reglas de cantidad estan claras.

Si falta algun dato, debe quedar:

```text
cotizable_por_bot=no
requiere_francisco=si
```

## Formulas

Las formulas concretas viven en Google Sheets, no en Gemini.

Modelo base sugerido:

```text
costo_total = costo_insumo + costo_proveedor + costo_diseno + costo_mano_obra + desperdicio
precio_calculado = costo_total / (1 - margen_utilidad)
precio_final = aplicar redondeo y precio_minimo
```

Si el calculo no puede completarse, `Catalogo_Publico.precio_final` debe quedar vacio y el producto debe escalar.
