# Guia De Edicion Para Francisco

Esta guia explica que puedes editar en Google Sheets para actualizar precios sin tocar el bot ni las formulas.

## Que Puedes Editar

Edita solo estas hojas:

- `Insumos`
- `ReglasPrecio`

En `Insumos` puedes cambiar costos de materiales, proveedor, fecha de actualizacion, observaciones y si el insumo esta activo.

En `ReglasPrecio` puedes cambiar costos adicionales, costo de diseno, mano de obra, desperdicio, margen, redondeo, precio minimo y si la regla esta activa.

## Que No Debes Editar

No edites manualmente:

- `PreciosCalculados`
- `Catalogo_Publico`
- columnas con formulas;
- headers de cualquier hoja;
- IDs como `id_producto` o `id_insumo`, salvo que estes creando una fila nueva controlada.

Estas hojas dependen de formulas. Si se editan a mano, el bot puede leer precios incorrectos.

## Cambiar Un Costo De Material

1. Abre la hoja `Insumos`.
2. Busca el material por `id_insumo` o `nombre_insumo`.
3. Cambia `costo_unitario`.
4. Actualiza `fecha_actualizacion`.
5. Revisa `PreciosCalculados` para confirmar que el precio se recalculo.
6. Revisa `Catalogo_Publico` para confirmar el precio que vera el bot.

## Cambiar Un Margen

1. Abre la hoja `ReglasPrecio`.
2. Busca el `id_producto`.
3. Cambia `margen_utilidad`.
4. Revisa `PreciosCalculados.precio_final`.
5. Revisa `Catalogo_Publico.precio_final`.

## Desactivar Un Producto

1. Abre `Catalogo`.
2. Busca el producto por `id_producto`.
3. Cambia `activo` a `no`.
4. Confirma que en `Catalogo_Publico` tambien quede `activo=no`.

Un producto inactivo no debe ser ofrecido por el bot.

## Marcar Un Producto Para Que Escale

1. Abre `Catalogo`.
2. Busca el `id_producto`.
3. Cambia `cotizable_por_bot` a `no`.
4. Cambia `requiere_francisco` a `si`.
5. Escribe el motivo en `observaciones`.

Usa esto cuando el precio depende de revision manual, stock, proveedor, medida especial o aprobacion comercial.

## Revisar Si Un Precio Quedo Bien

1. Cambia el costo o margen en `Insumos` o `ReglasPrecio`.
2. Abre `PreciosCalculados`.
3. Verifica `estado_calculo`.
4. Si `estado_calculo` indica pendiente o error, no marques el producto como cotizable.
5. Abre `Catalogo_Publico`.
6. Confirma que `precio_final` sea el valor que el bot puede mostrar al cliente.
7. Confirma que `cotizable_por_bot=si` solo cuando el precio ya esta completo.
