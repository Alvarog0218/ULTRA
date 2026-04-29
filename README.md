# ULTRA V1

Bot de WhatsApp para Ultra Diseño y Publicidad.

## Objetivo

La V1 atiende clientes por WhatsApp, recopila datos para cotizar, consulta estados de pedidos, registra conversaciones y escala a Francisco cuando el bot no puede resolver.

## Arquitectura V1

| Capa | Tecnología | Uso |
|---|---|---|
| WhatsApp | Meta Cloud API | Canal oficial del bot |
| Orquestación | n8n | Webhooks, reglas, Sheets, Gemini y envío |
| IA | Gemini Flash | Respuestas del asistente |
| Datos de negocio | Google Sheets | Fuente de verdad V1 |
| Persistencia técnica | PostgreSQL | Eventos, mensajes, errores e idempotencia |
| Modo local | Mock | Pruebas sin número real de WhatsApp |

Evolution API y Redis no forman parte de la V1. Los artefactos anteriores están en `_archive/`.

## Fuente De Verdad

Google Sheets sigue siendo la fuente de verdad de negocio para:

- `Clientes`
- `Pedidos`
- `Catalogo`
- `ChatLogs`

Postgres no almacena clientes, pedidos ni catálogo en V1. Solo guarda datos técnicos:

- eventos entrantes;
- mensajes procesados;
- mensajes enviados/recibidos;
- errores.

## Variables

Copia `.env.example` a `.env` y completa valores locales:

```powershell
Copy-Item .env.example .env
```

Variables principales:

- `BOT_MODE=mock` para pruebas sin WhatsApp real.
- `WHATSAPP_SEND_MODE=mock` para no enviar mensajes reales.
- `FRANCISCO_ADMIN_PHONE` para activar modo admin desde el teléfono personal de Francisco.
- `META_*` para Meta Cloud API cuando el número de Ultra esté disponible.
- `GOOGLE_*` para Google Sheets.
- `POSTGRES_*` para persistencia técnica.

No commitear `.env`, service accounts ni tokens.

## Desarrollo Local

```powershell
docker compose up -d
docker compose ps
```

Servicios:

- n8n: `http://localhost:5678`
- Postgres: `localhost:5432`

La migración técnica se carga desde `database/migrations/` cuando el volumen de Postgres se crea por primera vez.

## Workflow n8n

Workflow V1 base:

- `n8n-workflows/ultrabot_v1_meta_mock.json`

El flujo esperado:

1. Recibe webhook de Meta o payload mock.
2. Normaliza teléfono, texto y `message_id`.
3. Valida idempotencia en Postgres.
4. Registra evento y mensaje entrante.
5. Lee contexto de Google Sheets.
6. Construye prompt para Gemini.
7. Genera respuesta.
8. Guarda logs técnicos en Postgres y chat de negocio en Sheets.
9. En mock retorna la respuesta.
10. En live envía por Meta Cloud API.

## Modo Mock

Mientras no esté conectado el número real de Ultra:

```env
BOT_MODE=mock
WHATSAPP_SEND_MODE=mock
```

Esto permite probar el webhook y la lógica del bot sin enviar mensajes reales.

## Producción

La producción recomendada para V1:

- n8n en Fly.io o servicio equivalente.
- Postgres gestionado para logs técnicos.
- Secret manager del proveedor para `META_*`, `GEMINI_API_KEY`, `GOOGLE_*` y `N8N_ENCRYPTION_KEY`.
- Webhook público configurado en Meta Developers.

Ver `docs/V1_ARCHITECTURE.md` y `fly/README.md`.

## Seguridad

Ver `docs/SECURITY_NOTES.md`.

Antes de producción:

- rotar secretos anteriores;
- crear tokens nuevos de Meta;
- usar service account nueva o rotada para Google;
- configurar `N8N_ENCRYPTION_KEY`;
- proteger n8n con usuario y contraseña fuertes.
