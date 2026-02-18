# HACCP Copilot Workbench (MVP)

MVP multi-tenant para gestión HACCP con expediente audit-ready, detección de brechas y CAPA.

## Arquitectura
- **Frontend + Backend**: Next.js 14 (App Router + Route Handlers).
- **Base de datos**: PostgreSQL + Prisma.
- **Auth**: NextAuth (Credentials) + roles `admin`, `quality_manager`, `operator`, `auditor`.
- **Storage**: S3 compatible (MinIO local) para evidencias.
- **RAG P0**: chunks en tabla `DocumentChunk`, interfaz de embeddings con proveedores OpenAI/Ollama.

### Módulos P0 implementados
1. **Empresas/Sedes**: API CRUD básica (`/api/companies`, `/api/sites`).
2. **Evidencias (Expediente)**:
   - Upload PDF/PNG/JPG/XLSX (`/api/evidence/upload`).
   - Extracción de texto para PDF/XLSX, metadatos mínimos.
   - Indexación por chunks para chat RAG.
3. **Registros operativos**:
   - Temperaturas (`/api/temperatures`).
   - Checklist diaria (`/api/checklists`).
4. **Brechas**:
   - Reglas faltantes/out-of-range/vencidos (`services/gap-rules.ts`).
   - Cálculo de risk score por sede (`/api/gaps`).
5. **CAPA**:
   - Crear, listar y cerrar CAPA (`/api/capa`).
   - Cierre sincroniza estado de brecha.
6. **Audit Mode**:
   - Export ZIP con `summary.pdf` + carpetas de evidencia (`/api/audit/export`).
7. **Copilot (RAG)**:
   - Chat restringido a evidencia interna (`/api/chat`).
   - Si no hay contexto suficiente: respuesta de “No encuentro evidencia...”.

## Correr local (Docker + Node)

```bash
docker compose up -d
cp .env.example .env
npm install
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
npm run dev
```

## Variables de entorno
Ver `.env.example`.

## Seed demo
Genera:
- 1 empresa
- 1 sede
- 2 usuarios (`ana@demofoods.com`, `luis@demofoods.com`, password `demo1234`)
- 5 evidencias de ejemplo

## Tests
```bash
npm run test
```
Incluye 3 pruebas unitarias de reglas de brechas.

## Multi-tenant y permisos
- Aislamiento por `companyId` en queries principales.
- Control simple de rol por header `x-demo-auth` en endpoints MVP.
- `auditor` tiene acceso de solo lectura.

## Logs
- Prisma con logs de `error` y `warn`.
- TODO: centralizar auditoría completa en tabla de eventos.

## Limitaciones MVP
- UI básica (pantallas placeholder para iteración rápida 2–4 semanas).
- Auth de demo con `x-demo-auth` para pruebas API; integrar sesión completa en frontend.
- Export “PDF” actual es texto en archivo `summary.pdf` para simplificar P0.
- Embeddings simulados (interfaz lista para integración real).
- Sin OCR avanzado en imágenes (solo almacenamiento + metadatos).

## Próximos pasos (P1)
- TODO: OCR para imágenes.
- TODO: Integración WhatsApp para recordatorios.
- TODO: Plantillas HACCP por industria.
- TODO: Benchmark multi-sede.
- TODO: Importación masiva de planillas existentes.

