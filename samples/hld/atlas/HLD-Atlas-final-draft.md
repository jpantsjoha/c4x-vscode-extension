# High-level design (C4X final draft)

<!-- c4x:hld:enhanced -->

## Change log

| Revision | Basis | Status |
| --- | --- | --- |
| 1 | Code review | Baseline |
| 2 | Code and 2 documents | Awaiting review |

## Reviewers

| Role | Name | Decision |
| --- | --- | --- |
| Service owner | Unassigned | Pending |
| Architecture reviewer | Unassigned | Pending |

## Executive summary

Atlas lets a dispatcher record a delivery exception on a local workstation. ([server.py L1](./server.py#L1))

## System context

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

### Documented intent

Dispatchers need a record of unresolved delivery exceptions. ([README.md L3](./README.md#L3))

### Business outcomes

Recording a reason gives the next shift a starting point for follow-up. ([README.md L3](./README.md#L3))

### Scope

This review covers Atlas and Intake service. It reflects the selected code. Confirm the intended business outcome with the owner.

The dashboard is planned. The code only shows intake. ([README.md L5](./README.md#L5))

## Integration

### Container view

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

### Component view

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

## Data model

- The exceptions table stores a text reason. ([server.py L8](./server.py#L8))

### Ingestion

- The intake handler accepts bodies of 1 to 256 bytes. ([server.py L15](./server.py#L15))

## Security

- The server listens on the loopback interface. ([server.py L25](./server.py#L25))

Access should be limited to the dispatcher workstation. ([docs/operations.md L3](./docs/operations.md#L3))

## Release pipeline

The pilot calls for an endpoint check and a restore test before release. ([docs/operations.md L6](./docs/operations.md#L6))

## Evidence and review

1 unique file reviewed · 0 excerpts.

Leading folders · Project root (1)

File types · Python (1)

Links identify matching text. Check each interpretation against the current source.

## Assumptions

| Assumption | Follow-up | Source |
| --- | --- | --- |
| One dispatcher uses each workstation. | Check shift overlap. | [docs/operations.md L4](./docs/operations.md#L4) |

## Risks

| Risk | Follow-up | Source |
| --- | --- | --- |
| Disk failure could erase the only copy. | Agree a backup schedule and run a restore test. | [docs/operations.md L5](./docs/operations.md#L5) |

## Open questions

- Who owns the data and approves changes to this design?

- **Business outcomes** — How does the next shift retrieve it ([README.md L3](./README.md#L3))
- **Scope** — Confirm who will own the dashboard. ([README.md L5](./README.md#L5))
- **Security** — Check whether other local users can submit entries. ([docs/operations.md L3](./docs/operations.md#L3))
- **Release pipeline** — Identify who records the test results. ([docs/operations.md L6](./docs/operations.md#L6))
- **Documented intent** — Confirm which exceptions need escalation. ([README.md L3](./README.md#L3))
