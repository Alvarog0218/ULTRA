# ULTRA V1

Bot de WhatsApp para Ultra Diseno y Publicidad.

La V1 usa Meta Cloud API como canal oficial, n8n como orquestador, Gemini Flash como IA, Google Sheets como fuente de verdad del negocio y Postgres solo para logs tecnicos, eventos, errores e idempotencia.

Evolution API y Redis no forman parte de la V1. Los artefactos anteriores estan en `_archive/`.

## FASE 2: DATOS REALES + GEMINI REAL

La fase 2 prepara el paso desde mock validado hacia catalogo real y Gemini real sin cambiar la arquitectura V1.

Archivos base:

- `data/catalogo_inicial.csv`: catalogo inicial para revisar y luego subir a Google Sheets.
- `docs/CATALOG_VALIDATION.md`: reglas de revision antes de cargar el catalogo.
- `docs/GEMINI_REAL_PROMPT.md`: system instruction para Gemini usando solo datos del catalogo.
- `scripts/validate-catalog.js`: validacion local del CSV.

Reglas de fase 2:

- No inventar precios.
- No inventar tiempos.
- No enviar WhatsApp real durante esta preparacion.
- No tocar Meta real.
- Mantener `BOT_MODE=mock` y `WHATSAPP_SEND_MODE=mock` para pruebas locales.
- Si un producto no tiene precio cargado, debe escalar a Francisco.

Validar catalogo:

```powershell
node scripts/validate-catalog.js
```

Confirmar que el mock V1 sigue funcionando:

```powershell
node scripts/test-webhook.js
```

## Requisitos

- Docker Desktop instalado y corriendo.
- PowerShell desde la raiz del proyecto `ULTRA`.
- Puerto `5678` libre para n8n.
- Puerto `5432` libre para Postgres.

## 1. Crear El `.env`

Desde la raiz del proyecto:

```powershell
Copy-Item .env.example .env
```

Edita `.env` y deja valores minimos para desarrollo local:

```env
META_APP_ID=
META_APP_SECRET=
META_VERIFY_TOKEN=
META_ACCESS_TOKEN=
META_WABA_ID=
META_PHONE_NUMBER_ID=
META_GRAPH_API_VERSION=v23.0

GEMINI_API_KEY=

GOOGLE_SHEETS_ID=
GOOGLE_SERVICE_ACCOUNT_EMAIL=
GOOGLE_PRIVATE_KEY=

POSTGRES_HOST=postgres
POSTGRES_PORT=5432
POSTGRES_DB=ultra_bot
POSTGRES_USER=ultra_bot
POSTGRES_PASSWORD=ultra_local_password_change_me

FRANCISCO_ADMIN_PHONE=

BOT_MODE=mock
WHATSAPP_SEND_MODE=mock

N8N_BASIC_AUTH_USER=admin
N8N_BASIC_AUTH_PASSWORD=change_me_local
N8N_ENCRYPTION_KEY=change_me_32_chars_minimum_local_key
```

Reglas:

- No commitear `.env`.
- Para modo mock no necesitas `META_*`.
- Para probar solo el webhook mock tampoco necesitas `GEMINI_API_KEY` ni Google Sheets.
- Para el flujo completo con IA y Sheets, completa `GEMINI_API_KEY` y credenciales de Google.

## 2. Levantar Docker

Valida primero la configuracion:

```powershell
docker compose config --quiet
```

Levanta servicios:

```powershell
docker compose up -d
```

Verifica contenedores:

```powershell
docker compose ps
```

Servicios esperados:

- `ultra_n8n` en `http://localhost:5678`
- `ultra_postgres` en `localhost:5432`

Para ver logs:

```powershell
docker compose logs -f n8n
docker compose logs -f postgres
```

## 3. Aplicar La Migracion De Postgres

La migracion oficial esta en:

```text
database/migrations/001_ultra_bot_core.sql
```

Si es la primera vez que levantas Postgres con un volumen nuevo, Docker la aplica automaticamente porque `database/migrations/` esta montado en `/docker-entrypoint-initdb.d`.

Para verificar que las tablas existen:

```powershell
docker exec -it ultra_postgres psql -U ultra_bot -d ultra_bot -c "\dt"
```

Debes ver estas tablas:

- `bot_events`
- `processed_messages`
- `bot_messages`
- `bot_errors`

Si el volumen de Postgres ya existia antes y la migracion no corrio, aplicala manualmente:

```powershell
Get-Content database/migrations/001_ultra_bot_core.sql | docker exec -i ultra_postgres psql -U ultra_bot -d ultra_bot
```

Si cambiaste `POSTGRES_USER` o `POSTGRES_DB` en `.env`, reemplaza `ultra_bot` en los comandos.

## 4. Entrar A n8n

Abre:

```text
http://localhost:5678
```

Credenciales si usaste el `.env` minimo:

```text
Usuario: admin
Password: change_me_local
```

Si es el primer arranque, n8n puede pedir crear usuario interno. Crealo y guarda las credenciales localmente.

## 5. Importar `ultrabot_v1_meta_mock.json`

Archivo a importar:

```text
n8n-workflows/ultrabot_v1_meta_mock.json
```

Pasos en n8n:

1. Entra a `http://localhost:5678`.
2. Ve a `Workflows`.
3. Selecciona `Import from File`.
4. Elige `n8n-workflows/ultrabot_v1_meta_mock.json`.
5. Guarda el workflow.
6. Activalo si quieres probar el webhook en modo activo.

El workflow importado debe llamarse:

```text
Ultrabot V1 - Meta Cloud API + Mock
```

## 6. Probar El Modo Mock

Asegúrate de tener en `.env`:

```env
BOT_MODE=mock
WHATSAPP_SEND_MODE=mock
```

Reinicia n8n si cambiaste `.env`:

```powershell
docker compose restart n8n
```

## VALIDACIÓN MOCK END-TO-END

Una vez importado el workflow en n8n y **activado**, puedes correr las pruebas automáticas.
También asegúrate de crear la credencial de Postgres en n8n (Host: `postgres`, Port: `5432`, Database: `ultra_bot`, User: `ultra_bot`, Password: `ultra_local_password_change_me`).

Ejecuta el script de prueba end-to-end:

```powershell
node scripts/test-webhook.js
```

O si prefieres enviar peticiones manuales con extensiones como REST Client en VSCode:

```text
scripts/test-webhook.http
```

El script simulará:
1. Cliente nuevo pidiendo productos (se guardará evento en Postgres y generará mock IA).
2. Cliente preguntando estado (validará normalización y respuesta mock).
3. Administrador (detectará el número y activará modo admin).

Para ver los datos guardados en Postgres:

```powershell
docker exec -it ultra_postgres psql -U ultra_bot -d ultra_bot -c "SELECT * FROM bot_events;"
docker exec -it ultra_postgres psql -U ultra_bot -d ultra_bot -c "SELECT * FROM bot_messages;"
```

### Errores Comunes

- **404 Not Found**: El workflow no está importado o no está **activado**. Un workflow desactivado solo funciona en `/webhook-test` (con la UI abierta).
- **Error de Postgres (Credentials)**: Olvidaste crear o asignar la credencial `mock_postgres_id` en los nodos de n8n.
- **Mock Gemini**: Si no configuras `GEMINI_API_KEY`, no es un error, el sistema usará el fallback mock automático para no bloquear las pruebas.

## Comandos Utiles

Detener servicios sin borrar datos:

```powershell
docker compose stop
```

Reiniciar servicios:

```powershell
docker compose restart
```

Borrar contenedores y volumenes locales:

```powershell
docker compose down -v
```

Usa `down -v` solo si quieres recrear Postgres desde cero y volver a aplicar migraciones automaticamente.

## Estructura Oficial V1

```text
ULTRA/
  docker-compose.yml
  .env.example
  README.md
  database/
    migrations/
      001_ultra_bot_core.sql
  n8n-workflows/
    ultrabot_v1_meta_mock.json
  docs/
    V1_ARCHITECTURE.md
    SECURITY_NOTES.md
  _archive/
    README.md
```

## Seguridad

Ver `docs/SECURITY_NOTES.md`.

Antes de produccion:

- rota secretos anteriores;
- crea tokens nuevos de Meta;
- usa service account nueva o rotada para Google;
- configura `N8N_ENCRYPTION_KEY` fuerte;
- cambia `N8N_BASIC_AUTH_PASSWORD`;
- no subas `.env`, service accounts ni llaves privadas.
