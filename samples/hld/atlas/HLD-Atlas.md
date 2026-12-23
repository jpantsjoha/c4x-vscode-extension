# High-level design

<!-- c4x:hld:code -->

> Draft · C4X from code · Review before sharing.

## Executive summary

Atlas lets a dispatcher record a delivery exception on a local workstation. ([server.py L1](./server.py#L1))

## Purpose and scope

This review covers Atlas and Intake service. It reflects the selected code. Confirm the intended business outcome with the owner.

## Business context

**Atlas** · C1 shows who uses the system and which external services it relies on.

2 elements · 1 relationship

```c4x
%%{ c4: system-context }%%
graph TB
%% @arrows orthogonal
    Person(n1, "Dispatcher")
    System(n2, "Atlas")
    n1 -->|Records a delivery exception| n2
```

- **Dispatcher** — Reports a delivery problem ([server.py L1](./server.py#L1))
- **Atlas** — Records delivery exceptions ([server.py L1](./server.py#L1))

- Dispatcher → Atlas · Records a delivery exception ([server.py L1](./server.py#L1))

## Container view

**Atlas** · C2 shows the applications, services and stores that work together.

2 elements · 1 relationship

```c4x
%%{ c4: container }%%
graph TB
%% @arrows orthogonal
    Container(n1, "Intake service")
    ContainerDb(n2, "Exceptions")
    n1 -->|Inserts a reason| n2
```

- **Intake service** — Receives a reason over HTTP ([server.py L13](./server.py#L13))
- **Exceptions** — Stores reasons in SQLite ([server.py L7](./server.py#L7))

- Intake service → Exceptions · Inserts a reason ([server.py L9](./server.py#L9))

## Component view

**Intake service** · C3 looks inside one container and shows how its components interact.

2 components · 2 elements · 1 relationship

```c4x
%%{ c4: component }%%
graph TB
%% @arrows orthogonal
    Container_Boundary(scope, "Intake service") {
        Component(n1, "Intake")
        Component(n2, "Exception writer")
    }
    n1 -->|Passes the reason| n2
```

- **Intake** — Checks the request size ([server.py L15](./server.py#L15))
- **Exception writer** — Saves the reason ([server.py L9](./server.py#L9))

- Intake → Exception writer · Passes the reason ([server.py](./server.py) · several matches)

## Data model observations

- The exceptions table stores a text reason. ([server.py L8](./server.py#L8))

## Ingestion observations

- The intake handler accepts bodies of 1 to 256 bytes. ([server.py L15](./server.py#L15))

## Security observations

- The server listens on the loopback interface. ([server.py L25](./server.py#L25))

## Open questions

- Who owns the data and approves changes to this design?

## Evidence and review

1 unique file reviewed · 0 excerpts.

Leading folders · Project root (1)

File types · Python (1)

Links identify matching text. Check each interpretation against the current source.
