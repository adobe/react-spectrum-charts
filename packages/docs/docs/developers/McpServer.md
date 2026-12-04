# MCP Server

React Spectrum Charts provides an [MCP (Model Context Protocol)](https://modelcontextprotocol.io/) server that exposes documentation to AI assistants like Claude and Cursor. This enables AI tools to access accurate, up-to-date documentation when helping you build charts.

## Setup

Add the MCP server to your AI tool's configuration. The tool will automatically download and run the server — no manual installation needed.

### Claude Desktop

Add to your Claude Desktop configuration file:

**macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
**Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "react-spectrum-charts": {
      "command": "yarn",
      "args": ["dlx", "@adobe/react-spectrum-charts-mcp"]
    }
  }
}
```

Then restart Claude Desktop.

### Cursor

Add to your project's `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "react-spectrum-charts": {
      "command": "yarn",
      "args": ["dlx", "@adobe/react-spectrum-charts-mcp"]
    }
  }
}
```

Then restart Cursor.

> **Note:** You can also use `npx` or `pnpm dlx` instead of `yarn dlx`.

## Available Tools

The MCP server provides these tools:

### list_rsc_docs

Lists all available documentation pages with their IDs and titles.

**Example response:**
```json
[
  { "id": "intro", "title": "Introduction to React Spectrum Charts" },
  { "id": "api/Chart", "title": "Chart" },
  { "id": "api/visualizations/Bar", "title": "Bar" }
]
```

### read_rsc_doc

Returns the full markdown content for a documentation page by ID.

**Parameters:**
- `id` (string, required): Document ID from `list_rsc_docs`

**Example usage:**
```
read_rsc_doc({ id: "api/visualizations/Bar" })
```

### list_design_tokens / read_design_tokens

List the Spectrum 2 design token categories (foundation, colors, axis, legend, donut, motion, and more), then return the values for one category. Values come straight from `@spectrum-charts/core-s2/tokens`, the same tokens S2 charts render with.

**Example usage:**
```
read_design_tokens({ id: "axis" })
```

### list_design_guidelines / read_design_guideline

List the Spectrum 2 chart design guideline pages, then return one as markdown: when to use the chart, anatomy, limits, states, labels, accessibility, and do/don't rules. Style values are filled in from the design tokens, so each page has the exact values charts render with.

**Example usage:**
```
read_design_guideline({ id: "line" })
```

### list_chart_features / read_chart_feature

List the engine-agnostic chart features React Spectrum Charts implements, then return the detail for one feature.

## Usage Tips

When working with an AI assistant that has the MCP server configured:

1. Ask the assistant to check the React Spectrum Charts documentation for specific components
2. The assistant will use `list_rsc_docs` to find relevant pages
3. Then use `read_rsc_doc` to retrieve the full documentation

**Example prompts:**
- "Check the React Spectrum Charts docs for how to create a bar chart"
- "Look up the Chart component API in the RSC documentation"
- "What props does the Line component support? Check the docs."

## Troubleshooting

### Server not connecting

1. Check that the MCP configuration file is valid JSON
2. Restart the AI tool after configuration changes
3. For Claude Desktop, ensure Node.js 18+ is installed on your system

### Command not found

Try using the full path to your package runner:

```json
{
  "mcpServers": {
    "react-spectrum-charts": {
      "command": "/usr/local/bin/yarn",
      "args": ["dlx", "@adobe/react-spectrum-charts-mcp"]
    }
  }
}
```

