# ULTRA V1 Architecture

## Decision

V1 uses the official WhatsApp Business Platform / Meta Cloud API instead of Evolution API.

## Runtime Components

- n8n: workflow orchestration.
- Gemini Flash: assistant response generation.
- Google Sheets: source of truth for business data in V1 (`Clientes`, `Pedidos`, `Catalogo`, `ChatLogs`).
- Postgres: technical persistence only for events, messages, errors and idempotency.
- Meta Cloud API: WhatsApp webhook and outbound messages when the Ultra number is ready.

## Removed From V1

- Evolution API.
- Redis, because it was only supporting Evolution API.

## Modes

- `BOT_MODE=mock`: allows local testing without the real WhatsApp number.
- `WHATSAPP_SEND_MODE=mock`: records/returns outbound messages without sending to Meta.
- `BOT_MODE=live` and `WHATSAPP_SEND_MODE=live`: intended for the connected Ultra WhatsApp number.

## End-to-End Flow

1. Meta Cloud API or a mock request calls the n8n webhook.
2. n8n validates webhook/token and normalizes the inbound payload.
3. n8n checks `processed_messages` to avoid duplicate processing.
4. n8n writes raw event data to `bot_events`.
5. n8n reads business context from Google Sheets.
6. n8n builds the Gemini prompt with catalog, customer, order and chat context.
7. Gemini returns a short WhatsApp-ready response.
8. n8n stores inbound/outbound messages in Postgres and appends business chat logs to Google Sheets.
9. If `WHATSAPP_SEND_MODE=mock`, n8n returns the response without sending.
10. If `WHATSAPP_SEND_MODE=live`, n8n sends the message through Meta Cloud API.

## Admin Rule

`FRANCISCO_ADMIN_PHONE` is the personal admin number. The Ultra WhatsApp number is the bot number. Admin behavior must be implemented in the workflow by checking the normalized sender phone.
