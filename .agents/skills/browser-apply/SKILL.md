---
name: browser-apply
version: 2.0.0
description: >
  Daemon + CLI para automatizar candidaturas de empleo.
  El asistente prepara CV, cover letter y steps.
  El daemon (en tu máquina) ejecuta Playwright, abre Chrome,
  rellena formularios y sube PDFs. Tú solo resuelves CAPTCHAs.
context: fork
---

# Browser Apply

Pipeline completo gestión por el asistente → ejecución por el daemon en tu máquina.

## Arquitectura

```
browser-apply/
├── daemon.ps1           ← ← ← EL CORE: proceso que vigila la cola
├── cli/src/cli.ts       ← Motor Playwright con soporte CAPTCHA
├── cli/package.json
├── queue/               ← Cola de trabajos
│   ├── pending/         ← El asistente escribe aquí los trabajos
│   ├── running/         ← Procesándose ahora
│   ├── done/            ← Completados
│   └── failed/          ← Fallos
├── portals/             ← Plantillas por portal
│   ├── smartrecruiters.json
│   ├── linkedin.json
│   ├── infojobs.json
│   ├── indeed.json
│   └── tecnoempleo.json
├── example-zooplus.json
└── SKILL.md
```

## Setup (una vez en tu máquina)

```powershell
cd .agents\skills\browser-apply\cli
npm install
npx playwright install chromium
```

## Tu flujo

### 1. Inicias el daemon (una vez, lo dejas corriendo)

```powershell
cd .agents\skills\browser-apply
.\daemon.ps1
```

El daemon se queda vigilando la cola. Cuando haya trabajo, lo procesa solo.

### 2. Yo hago todo lo demás

- Busco ofertas → las evaluó → preparo CV + cover letter (PDFs)
- Escribo los steps + metadatos en `queue/pending/<empresa>/`
- El daemon detecta el trabajo y lo procesa

### 3. Solo resuelves CAPTCHAs

Cuando el daemon encuentra un CAPTCHA:

1. ⚠ Chrome se abre automáticamente
2. ⚠ El daemon muestra un aviso en la consola
3. ✅ Vas a la ventana de Chrome, resuelves el CAPTCHA
4. ✅ Vuelves a la terminal del daemon y pulsas **ENTER**
5. ✅ La automatización continúa sola

### 4. Revisas resultados

El daemon mueve los trabajos completados a `queue/done/` y los fallidos a `queue/failed/`.
Puedes ver screenshots y logs dentro de cada carpeta.

## Portal templates

| Portal | Descripción |
|--------|-------------|
| `smartrecruiters` | Usado por zooplus, Deliveroo, Glovo |
| `linkedin` | Easy Apply (requiere login previo) |
| `infojobs` | Portal español |
| `indeed` | Portal internacional |
| `tecnoempleo` | Portal IT España |

## CAPTCHA handling

El CLI tiene una acción `captcha` que:
1. Toma un screenshot
2. Crea `captcha_pending.flag` en el directorio del trabajo
3. Espera a que aparezca `captcha_done.flag`
4. Cuando aparece, borra los flags y continúa

El daemon detecta `captcha_pending.flag` y:
1. Muestra un aviso en pantalla
2. Espera a que pulses ENTER
3. Crea `captcha_done.flag` → el CLI continúa

## Formato del JSON de pasos

```json
[
  { "action": "navigate", "url": "https://...", "headless": false },
  { "action": "wait", "ms": 3000 },
  { "action": "fill", "selector": "input[name='email']", "value": "k.angulogil@gmail.com" },
  { "action": "upload", "selector": "input[type='file']", "filepath": "../../../cv/main_empresa.pdf" },
  { "action": "click", "selector": "button:has-text('Submit')" },
  { "action": "captcha", "path": "captcha_screenshot.png" },
  { "action": "extract" },
  { "action": "close" }
]
```
