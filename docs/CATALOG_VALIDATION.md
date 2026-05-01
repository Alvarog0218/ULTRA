# Validacion Del Catalogo

Este checklist debe ejecutarse antes de subir `data/catalogo_inicial.csv` a Google Sheets.

## Reglas Obligatorias

- Mantener exactamente los headers definidos en `data/catalogo_inicial.csv`.
- No inventar precios. Si no hay precio confirmado, dejar `precio_base` y `precio_unitario` vacios.
- Si el producto no tiene precio, usar `tiene_precio=no`, `cotizable_por_bot=no` y `requiere_francisco=si`.
- Si Ultra tiene precio, pero todavia no esta cargado en el archivo, usar `tiene_precio=pendiente`, `cotizable_por_bot=no` y `requiere_francisco=si`.
- Solo usar `cotizable_por_bot=si` cuando `tiene_precio=si` y el precio suficiente ya este cargado.
- Si `requiere_francisco=si`, Gemini debe escalar y no debe calcular precio final.
- `activo` solo puede ser `si` o `no`.
- `tiempo_total_estimado_dias_habiles` debe ser la suma de `tiempo_diseno_dias_habiles` y `tiempo_produccion_dias_habiles`.
- `cantidad_minima`, `tiempo_diseno_dias_habiles` y `tiempo_produccion_dias_habiles` deben ser numericos.
- Los IDs de producto deben ser unicos y estables.

## Revision Manual Antes De Sheets

1. Confirmar con Francisco los productos marcados como `tiene_precio=pendiente`.
2. Confirmar si las cantidades minimas, maximas e incrementos son correctos.
3. Confirmar que las preguntas necesarias cubren los datos minimos para cotizar o producir.
4. Revisar que las observaciones no contradigan tiempos, cantidades o reglas de escalamiento.
5. Ejecutar:

```powershell
node scripts/validate-catalog.js
```

No subir a Google Sheets si el script reporta errores.
