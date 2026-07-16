# AI Job Search

Asistente de búsqueda de empleo impulsado por IA, construido sobre [OpenCode](https://opencode.ai). Fork, completa tu perfil y deja que OpenCode evalúe ofertas, adapte tu CV, escriba cartas de presentación y te prepare para entrevistas.

> Basado en el proyecto original de [Mads Lorentzen](https://github.com/MadsLorentzen/ai-job-search), adaptado para usar OpenCode en lugar de Claude Code.

## Qué es esto

Un flujo de trabajo estructurado que convierte OpenCode en un asistente integral de búsqueda de empleo. El workflow central (auto-profiling, evaluación de fit, y el pipeline drafter-reviewer) es **agnóstico en idioma y país**. Las herramientas de búsqueda de empleo están configuradas para el mercado español (LinkedIn), pero el patrón está diseñado para adaptarse a tu portal de empleo local.

```
/setup          /scrape              /apply <url>
  |                |                     |
  v                v                     v
Completa       Busca ofertas        Evalúa fit
tu perfil      en portales          Score & recomienda
  |                |                     |
  v                v                     v
Archivos       Presenta matches    Redacta CV + Cover Letter
listos         con fit ratings     (LaTeX, adaptados)
                   |                     |
                   v                     v
               Elige un match       Agente revisor critica
               -> /apply            -> Revise -> Output final
```

## Requisitos previos

- [OpenCode](https://opencode.ai) (CLI)
- [Bun](https://bun.sh) (para las herramientas de búsqueda de empleo)
- Distribución LaTeX con `lualatex` y `xelatex`: [MiKTeX](https://miktex.org/) (Windows) o [TeX Live](https://tug.org/texlive/) (macOS/Linux). El CV se compila con `lualatex` y la cover letter con `xelatex` (cover.cls requiere fontspec).
- Opcional: `pdftotext` de [poppler](https://poppler.freedesktop.org/) para verificación ATS del CV compilado.

## Inicio rápido

### 1. Clonar y configurar

```bash
git clone https://github.com/KaiAnGi/ai-job-search.git
cd ai-job-search
```

### 2. Instalar dependencias de búsqueda de empleo

```bash
cd .agents/skills/linkedin-search/cli && bun install && cd ../../../..
```

### 3. Configurar tu perfil

Abre OpenCode en el repositorio y solicita el workflow de setup:

```
setup
```

El asistente te guiará para completar tu perfil en `AGENTS.md` y los archivos de skills en `.claude/skills/job-application-assistant/`.

### 4. Buscar empleo

```
scrape
```

Busca ofertas en portales de empleo que coincidan con tu perfil, elimina duplicados y las presenta ordenadas por fit.

### 5. Aplicar a una oferta

```
apply <url del posting>
```

O pega la descripción del puesto directamente:

```
apply [pega aquí la descripción del puesto]
```

Ejecuta el workflow completo: evalúa fit, redacta CV + cover letter, revisa con un agente secundario, corrige, compila PDFs y presenta el output final.

## Otros comandos

- **`rank`** - Evalúa en lote todas las ofertas scrapeadas contra el framework de fit y devuelve un shortlist rankeado.
- **`outcome`** - Registra qué pasó con una aplicación (entrevistas, ofertas, rechazos).
- **`expand`** - Descubre competencias ocultas en tus documentos y presencia online.
- **`upskill`** - Analiza gaps de skill y genera un plan de aprendizaje con recursos.
- **`add-portal`** - Genera una skill de búsqueda para tu portal de empleo local.
- **`add-template`** - Registra un template LaTeX personalizado para CV o cover letter.
- **`reset`** - Reinicia datos del perfil o carpeta de documentos.

## Estructura del proyecto

```
ai-job-search/
├── AGENTS.md                           # Perfil del candidato + reglas del workflow
├── opencode.json                       # Configuración de OpenCode
├── .claude/
│   ├── commands/                       # Definiciones de comandos
│   │   ├── apply.md                    # Workflow /apply
│   │   ├── setup.md                    # Onboarding /setup
│   │   └── ...
│   ├── skills/
│   │   ├── job-application-assistant/  # Skill principal de aplicación
│   │   │   ├── SKILL.md
│   │   │   ├── 01-candidate-profile.md
│   │   │   ├── 02-behavioral-profile.md
│   │   │   ├── 03-writing-style.md
│   │   │   ├── 04-job-evaluation.md
│   │   │   ├── 05-cv-templates.md
│   │   │   ├── 06-cover-letter-templates.md
│   │   │   └── 07-interview-prep.md
│   │   └── upskill/
│   └── settings.json
├── .opencode/
│   └── skills/                         # Skills de OpenCode (workflows)
│       ├── apply.skill.md
│       ├── setup.skill.md
│       ├── rank.skill.md
│       └── ...
├── .agents/skills/                     # CLI tools de búsqueda de empleo
│   └── linkedin-search/                # Búsqueda en LinkedIn (agnóstico de país)
├── cv/
│   └── main_example.tex               # Template LaTeX CV (moderncv)
├── cover_letters/
│   ├── cover.cls                       # Clase LaTeX para cover letters
│   └── OpenFonts/                      # Fuentes Lato + Raleway
├── documents/                          # Materiales fuente para /setup
├── job_scraper/                        # Estado del scraper
├── job_search_tracker.csv              # Tracker de aplicaciones
└── salary_lookup.py                    # Benchmarking salarial (opcional)
```

## Cómo funciona `/apply`

El comando `/apply` ejecuta un **workflow drafter-reviewer** con compilación obligatoria de PDFs:

1. **Parsea** el posting (URL o texto)
2. **Evalúa fit** contra tu perfil (skills, experiencia, cultura, ubicación, alineación de carrera)
3. **Redacta** CV y cover letter adaptados en LaTeX
4. **Lanza un agente revisor** que investiga la empresa y critica los borradores
5. **Revisa** basándose en el feedback del revisor
6. **Compila e inspecciona** ambos PDFs: lualatex para el CV, xelatex para la cover letter. OpenCode lee las páginas renderizadas y itera sobre el LaTeX hasta que el layout esté limpio.
7. **Verifica ATS**: extrae la capa de texto del PDF y verifica contactos, orden de lectura y cobertura de keywords.
8. **Presenta** el output final con un checklist de verificación.

### Qué hace diferente este workflow

- **Loop de verificación de PDF.** Los templates LaTeX producen output que "se ve bien en el .tex" pero rompe en el PDF: títulos de empleo huérfanos, cover letters que se desbordan a página 2, fuentes de bullets que silenciosamente vuelven al body font. `/apply` compila e inspecciona visualmente cada PDF y aplica fixes específicos hasta que el layout esté limpio.
- **Verificación ATS en la capa de texto.** Un ATS lee el texto embebido del PDF, no la página renderizada. `/apply` extrae la capa de texto y verifica contactos, orden de lectura y cobertura de keywords como las vería un parser.
- **Corte de CV pesado por relevancia.** Cuando un CV desborda 2 páginas, el workflow no corta mecánicamente de la sección "más antigua". Puntúa cada línea por (a) relevancia para el posting, (b) unicidad en el documento, (c) si la cover letter depende de ella, y corta la línea con menor score primero.
- **Separación drafter-reviewer.** Un segundo agente de OpenCode, con contexto fresco, investiga la empresa y critica los borradores. Luego el drafter corrige. Esto atrapa keywords perdidas, framing débil y lenguaje genérico que una sola pasada suele dejar.

## Personalización

### Archivos para editar manualmente

| Archivo | Qué cambiar |
|---------|-------------|
| `AGENTS.md` | Tu perfil completo (nombre, educación, experiencia, skills, metas) |
| `01-candidate-profile.md` | Versión estructurada de tu CV |
| `02-behavioral-profile.md` | Tu assessment conductual |
| `04-job-evaluation.md` | Áreas de match de skills y metas de carrera |
| `05-cv-templates.md` | Templates de profile statement para diferentes tipos de rol |
| `07-interview-prep.md` | Tus ejemplos STAR de experiencia real |

### Templates LaTeX

El CV usa [moderncv](https://ctan.org/pkg/moderncv) (estilo banking). La cover letter usa un `cover.cls` personalizado con fuentes Lato/Raleway.

Para usar tu propio template, ejecuta `add-template`. Apunta a tu archivo `.tex` (con sus `.cls`/`.sty` y fuentes). El comando captura las instrucciones del template, ejecuta un test compile y lo activa para `/apply`.

### Herramientas de búsqueda de empleo

La herramienta `linkedin-search` funciona para cualquier país. Para mercados locales, ejecuta `add-portal` con la URL de tu portal de empleo: scaffolds una CLI skill con la misma estructura que las incluidas.

### Benchmarking salarial

La herramienta funciona con datos salariales que tú provees. Ver `tools/README_SALARY_TOOL.md` para el formato esperado. Si no tienes datos, el paso se omite.

### Empezar de cero

```
reset profile    # Limpia datos del perfil, preserva reglas del framework
reset documents  # Elimina archivos de documents/
reset all        # Ambos
```

`reset` muestra exactamente qué se eliminará y requiere confirmación.

## Tips para mejores resultados

### La profundidad del perfil importa

El factor más importante en la calidad del output es cuánto detalle pones en tu perfil:

- **Descripciones de roles:** No solo listes títulos. Describe qué hiciste: proyectos específicos, herramientas usadas, responsabilidades y logros medibles.
- **Skills en contexto:** En vez de listar "Python", describe cómo y dónde lo aplicaste.
- **Todos los caminos de onboarding funcionan:** Ya sea que apuntes `/setup` a tu carpeta `documents/`, pegues un CV, o hagas la entrevista, el principio es el mismo: input más rico produce output más preciso.

## Acknowledgements

- [Mads Lorentzen](https://github.com/MadsLorentzen) - Autor del proyecto original [ai-job-search](https://github.com/MadsLorentzen/ai-job-search)
- [Mikkel Krogholm](https://github.com/mikkelkrogsholm) - Herramientas CLI de búsqueda de empleo
- Construido con [OpenCode](https://opencode.ai)

## License

MIT
