# Security Notes

The project previously contained local credentials and provider-specific artifacts. Treat all existing local secrets as compromised for production purposes and rotate them before going live.

Items to rotate or replace:

- Any value currently stored in `.env`.
- Old Evolution API keys referenced in legacy docs, workflows or QR helper files.
- The root Google service-account JSON file matching `ultra-*.json`.
- Tokens or instance metadata stored in `instances.json` and `qr_*.json`.
- Any n8n credentials created before this cleanup if they used the old Evolution API setup.

Legacy artifacts under `_archive/` are intentionally ignored by Git except `_archive/README.md`, because older files may contain obsolete tokens, instance snapshots or hardcoded local keys.

V1 must load secrets only from `.env`, n8n credentials, Docker secrets or the production hosting secret manager. Do not commit real tokens, private keys or service account files.
