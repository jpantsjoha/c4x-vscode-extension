# Atlas
An operator uses the Atlas assistant to answer delivery questions.
Atlas runs the Harness app, MCP server and Context Store database.
Harness calls MCP server, then MCP server queries Context Store for delivery data.
Inside Harness, the Planner calls the Tool Router to choose a delivery tool.
