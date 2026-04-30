# Fase 2 - Google Sheets Real + Gemini Real

## Alcance

Esta fase conecta el bot con datos reales de negocio usando Google Sheets como fuente de verdad.

Se mantiene la arquitectura oficial:

- n8n como orquestador.
- Postgres solo para eventos, mensajes, errores e idempotencia.
- Google Sheets como fuente de verdad del negocio.
- Gemini como IA para clasificar intenciones, extraer datos y redactar respuestas.
- WhatsApp sigue en modo mock.
- Meta Cloud API no se activa todavia.
- No se usa Evolution API.
- No se usa Redis.
- No se migran clientes, pedidos ni catalogo a Postgres.

## Catalogo Real

El archivo:

```text
data/catalogo_inicial.csv
```

debe subirse a la hoja `Catalogo` del Google Sheet de Ultra.

La hoja `Catalogo` debe respetar exactamente los headers definidos en:

```text
docs/SHEETS_SCHEMA.md
```

## Reglas De Cotizacion

- Los productos sin precio no se cotizan automaticamente.
- Si `tiene_precio=no`, el bot solo recopila datos faltantes y escala a Francisco.
- Si `requiere_francisco=si`, el bot debe escalar aunque el cliente entregue todos los datos.
- Si `cotizable_por_bot=si`, el bot puede generar una cotizacion preliminar usando los datos del catalogo.
- No se deben inventar precios.
- No se deben inventar tiempos.
- Si `precio_base` y `precio_unitario` estan vacios, Gemini no debe producir valor monetario final.

## Gemini

Gemini debe devolver JSON estructurado, no texto libre.

El JSON debe permitir que n8n:

- identifique intencion;
- detecte productos;
- detecte datos faltantes;
- decida si escala a Francisco;
- redacte una respuesta corta para WhatsApp;
- registre eventos tecnicos en Postgres;
- actualice Google Sheets cuando el workflow lo implemente.

## WhatsApp

WhatsApp sigue en modo mock:

```env
BOT_MODE=mock
WHATSAPP_SEND_MODE=mock
```

No activar Meta Cloud API todavia.

## Siguiente Paso Tecnico

El siguiente paso es modificar el workflow n8n para:

1. Leer `Catalogo` desde Google Sheets.
2. Pasar el catalogo como contexto a Gemini.
3. Usar el prompt de `docs/GEMINI_REAL_PROMPT.md`.
4. Validar que Gemini responda JSON valido.
5. Guardar eventos y errores tecnicos en Postgres.
6. Mantener salida WhatsApp en mock.
