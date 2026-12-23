# High-level design

> Draft · C4X Beta · Review before sharing.

## Purpose and scope

Use this document to review the system boundary, responsibilities and connections visible in the sampled files.

Atlas helps operators answer delivery questions. (S1 line 2)

## C1 · Business context

**Atlas**

```c4x
%%{ c4: system-context }%%
graph TB
    Person(n1, "Operator")
    System(n2, "Atlas")
    n1 -->|Asks about deliveries| n2
```

- **Operator** — Asks delivery questions (S1 line 2)
- **Atlas** — Answers delivery questions (S1 line 2)

Connections in diagram order · S1 line 2

## C2 · Containers

**Atlas**

```c4x
%%{ c4: container }%%
graph TB
    Container(n1, "Harness")
    Container(n2, "MCP server")
    ContainerDb(n3, "Context Store")
    n1 -->|Calls delivery tool| n2
    n2 -->|Queries delivery data| n3
```

- **Harness** — Runs the assistant (S1 line 3)
- **MCP server** — Queries delivery information (S1 line 4)
- **Context Store** — Stores delivery information (S1 line 4)

Connections in diagram order · S1 line 4, S1 line 4

## C3 · Components

**Harness**

```c4x
%%{ c4: component }%%
graph TB
    Container_Boundary(scope, "Harness") {
        Component(n1, "Planner")
        Component(n2, "Tool Router")
    }
    n1 -->|Requests tool selection| n2
```

- **Planner** — Requests a tool (S1 line 5)
- **Tool Router** — Chooses the delivery tool (S1 line 5)

Connections in diagram order · S1 line 5

## Agent flow

Proposed order from S1 line 4. Verify the sequence with the system owner.

```c4x
%%{ c4: dynamic }%%
graph TB
    Container(n1, "Harness")
    Container(n2, "MCP server")
    ContainerDb(n3, "Context Store")
    n1 -->|Calls delivery tool| n2
    n2 -->|Queries delivery data| n3
```

1. Harness → MCP server · Calls delivery tool (S1 line 4)
2. MCP server → Context Store · Queries delivery data (S1 line 4)

## Evidence and review

Sampled 1 file(s). References locate matching text. Check each interpretation, missing dependencies and data ownership.

- S1 · `orders.md`
