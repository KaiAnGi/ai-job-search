# Search Queries for Job Scraper

<!-- SETUP: Customized for Kai Angulo Gil - Full Stack Developer in Madrid, Spain -->

## Search Sites

Primary (Spanish job market):
- **linkedin.com/jobs** - LinkedIn job listings (filter: Spain / Madrid)
- **infojobs.net** - largest Spanish job board
- **indeed.es** - Indeed Spain
- **tecnoempleo.com** - IT/tech focused job board in Spain

Secondary (company career pages via Google):
- Direct Google searches with `site:` filters for known target companies

## Query Categories

Queries are grouped by priority. Each query should be combined with location terms (e.g. "Madrid", "Alcalá de Henares") where the site supports it.

### Priority 1: Full Stack Developer

These match your strongest and most desired career direction.

```
site:linkedin.com/jobs "Full Stack Developer" Madrid
site:linkedin.com/jobs "Desarrollador Full Stack" Madrid
site:linkedin.com/jobs React developer Madrid
site:infojobs.net "Full Stack" Madrid
site:infojobs.net React Madrid
site:indeed.es "Full Stack Developer" Madrid
```

### Priority 2: React / Front-End Focus

These match your domain expertise.

```
site:linkedin.com/jobs React developer Madrid
site:linkedin.com/jobs "Front-End" React TypeScript Madrid
site:tecnoempleo.com React Madrid
site:infojobs.net "Front-End" React Madrid
```

### Priority 3: Java / Back-End Roles

Adjacent roles you could pivot into.

```
site:linkedin.com/jobs Java Spring developer Madrid
site:linkedin.com/jobs "Back-End" Java Spring Madrid
site:infojobs.net Java Spring Boot Madrid
site:indeed.es Java developer Madrid
```

### Priority 4: Broader Technical / Junior

Wider net for entry-level and junior roles.

```
site:linkedin.com/jobs "Junior" developer Madrid
site:linkedin.com/jobs "Desarrollador" JavaScript Madrid
site:infojobs.net programador junior Madrid
site:tecnoempleo.com junior Madrid
```

## Location Filter

When evaluating results, verify the job location is within reasonable commute distance from your home. Define acceptable areas:
- Alcalá de Henares and surrounding areas
- Madrid capital (30-40 min by transit)
- Corredor del Henares (Alcalá, Torrejón, Azuqueca)
- Guadalajara (borderline - ~45 min by transit)
- Outside Comunidad de Madrid (too far)

## Date Filter

Only include jobs posted within the last 14 days, or with an application deadline that has not yet passed. If a posting date cannot be determined, include it but flag as "date unknown".

## Adapting Queries

If the user specifies a focus area, select queries from the matching category and also generate 2-3 custom queries for that focus. For example:
- "scrape Angular" -> Angular-specific queries
- "scrape React" -> React/front-end focused queries
