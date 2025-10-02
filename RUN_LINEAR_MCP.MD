# Este comando se debe correr en la carpeta donde se esta trabajando con claude

npx -y mcp-remote https://mcp.linear.app/sse

# el archivo de configuracion config.js del mcp debe estar aqui

C:\Users\User\.claude

## Contenido del archivo config.js

{
"mcpServers": {
"linear": {
"command": "npx",
"args": ["-y", "mcp-remote", "https://mcp.linear.app/sse"]
}
}
}

claude mcp add linear npx mcp-remote https://mcp.linear.app/sse

# Este es el comando para agregar el mcp de linear

claude mcp add linear cmd /c npx mcp-remote https://mcp.linear.app/sse

Added stdio MCP server linear with command: cmd /c npx mcp-remote https://mcp.linear.app/sse to local config File modified: C:\Users\User\.claude.json [project: D:\DesarrolloGuiadoPorIA\project1]

claude mcp get linear

https://linear.app/spotlight7/issue/SPO-10/implementar-validacion-segura-con-otp-para-entrega-de-pedidos
