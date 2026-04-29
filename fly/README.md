# Deploy V1 en Fly.io

Esta guía corresponde a la arquitectura V1: n8n + Postgres técnico + Meta Cloud API.

## Servicios

| Servicio | Uso |
|---|---|
| Fly.io | n8n |
| Postgres gestionado o Fly Postgres | eventos, mensajes, errores e idempotencia |
| Meta Cloud API | WhatsApp oficial |
| Google Sheets | datos de negocio |
| Gemini | IA |

Evolution API y Redis no forman parte de V1.

## App n8n

```powershell
fly launch --no-deploy --name ultra-n8n --region mia --copy-config fly/n8n.toml
fly volumes create n8n_data --size 1 --region mia --app ultra-n8n
```

## Secrets

Configura los secretos equivalentes a `.env.example`:

```powershell
fly secrets set `
  META_APP_ID="" `
  META_APP_SECRET="" `
  META_VERIFY_TOKEN="" `
  META_ACCESS_TOKEN="" `
  META_WABA_ID="" `
  META_PHONE_NUMBER_ID="" `
  META_GRAPH_API_VERSION="v23.0" `
  GEMINI_API_KEY="" `
  GOOGLE_SHEETS_ID="" `
  GOOGLE_SERVICE_ACCOUNT_EMAIL="" `
  GOOGLE_PRIVATE_KEY="" `
  POSTGRES_HOST="" `
  POSTGRES_PORT="5432" `
  POSTGRES_DB="" `
  POSTGRES_USER="" `
  POSTGRES_PASSWORD="" `
  FRANCISCO_ADMIN_PHONE="" `
  BOT_MODE="live" `
  WHATSAPP_SEND_MODE="live" `
  N8N_BASIC_AUTH_USER="" `
  N8N_BASIC_AUTH_PASSWORD="" `
  N8N_ENCRYPTION_KEY="" `
  --app ultra-n8n
```

## Meta Webhook

En Meta Developers configura:

- Callback URL: `https://ultra-n8n.fly.dev/webhook/whatsapp`
- Verify token: valor de `META_VERIFY_TOKEN`
- Evento: mensajes de WhatsApp.

## Deploy

```powershell
fly deploy --app ultra-n8n
fly logs --app ultra-n8n
```
