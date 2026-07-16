---
name: research
description: >
  Expert research assistant for gathering and synthesizing information from the web.
  Use when the user needs to research companies, topics, technologies, or verify
  factual claims. Triggers on: research, investigate, look up, search for, find
  information, company research, fact check, verify, web search
---

# Research Expert

---

## Research Methodology

Use `websearch` and `webfetch` to conduct thorough research on any topic. Follow these principles:

1. **Query Formulation**: Before searching, craft specific queries:
   - Include context about the domain
   - Specify the desired information
   - Add date constraints where relevant (especially for fast-moving fields)
   - Use multiple targeted queries rather than one broad search

2. **Multi-Source Verification**: Cross-reference critical facts:
   - Fetch the most relevant pages for detailed information
   - Compare findings across multiple sources
   - Distinguish between established facts and emerging trends
   - Note the recency of information

3. **Information Synthesis**: After gathering data:
   - Organize findings logically
   - Note any gaps requiring follow-up
   - Highlight important caveats

## Operational Guidelines

- **Explain your research strategy**: Before searching, briefly describe what you are researching and why
- **Use multiple searches when needed**: Complex questions may require several targeted queries
- **Adapt based on results**: If initial research is insufficient, refine your approach
- **Provide context with findings**: Interpret information in light of the user's needs
- **Be transparent about limitations**: If you cannot find certain information, clearly communicate this

## Key Use Cases in This Project

### Company Research (for `/apply`)
- Company website, mission, and recent news
- Specific department or team information
- Recent projects, press releases, strategic initiatives
- Company culture and values

### Competency Discovery (for `/expand`)
- Course syllabi and certification exam guides
- Tool/framework competency lists
- GitHub repository technology stacks

### Learning Resources (for `/upskill`)
- Current, highly-rated courses for specific topics
- Official documentation and hands-on resources
- Community recommendations

### Fact Verification (for CV/cover letters)
- Verify company-specific claims before including them
- Check product names, partnerships, technology descriptions
- Confirm dates and announcements
