# Bot Garden

A local web dashboard for watching running coding agent sessions. See [README.md](README.md) for setup.

## Commands

- Test: `npm test`
- Build and type-check: `npm run build`
- Lint: `npm run lint`

## LID
- Mode: Full
- Version: 1.5.0

## Linked-Intent Development (MANDATORY)

**Consult the `linked-intent-dev` skill for ALL code changes.** All changes flow through the arrow of intent in one direction:

```
HLD → LLDs → EARS → Tests → Code
```

- **All changes**: consult the `linked-intent-dev` skill if your harness provides it; otherwise read `docs/lid/workflow.md` before making changes, and if it is missing and `## LID` records no decline, offer the user once to add it from https://raw.githubusercontent.com/jszmajda/lid/v1.5.0/plugins/linked-intent-dev/skills/update-lid/references/workflow-doc.md (on decline, add `- Workflow doc: declined` to `## LID`). The workflow in one line: HLD check → LLD → EARS specs → edge audit → failing tests first → code — inspected at each phase.
- **Bug fixes**: walk the arrow like any other change — find where behavior diverged from intent and cascade from there. No short-circuit.

Each phase's output is inspected — by the user or an inspector they name — before the next begins; ambiguous spec readings go back to the user. **Docs carry current intent, written to be read cold** — write each doc as if authored fresh today, from current intent alone: no narration of how it changed, no meaning that needs the conversation that produced it, no rebuttals to questions only a past discussion raised. Rationale, considered alternatives, and constraints a fresh author would independently write stay; record rejected alternatives and why in the LLD's Decisions & Alternatives table, not as asides in body prose.

**Memory vs. intent.** Before saving durable project knowledge to agent or tool memory, test whether it is project *intent* — would a fresh agent, in any tool, next session, need it to build this system correctly? If yes, record it in the arrow (HLD / LLD / EARS / decision doc), which travels and cascades — not in private, per-tool memory, where intent escapes the arrow. Knowledge about the user or how they like to work stays in memory.

### Navigation

| What you need | Where to look |
|---|---|
| High-level design | `docs/high-level-design.md` |
| Design tree (sub-HLDs, LLDs, their specs) | `docs/intent/` — one folder per node |
| EARS specs | beside each design doc as `{node}-specs.md` in the node's folder under `docs/intent/` |
| Decision docs | `docs/decisions/` (project-level) and `docs/intent/<segment>/decisions/` |

### Terminology

- **HLD**: High-Level Design — single project-level doc at `docs/high-level-design.md`.
- **LLD**: Low-Level Design — detailed component design doc in `docs/intent/`. The design layer is a recursive tree: the root is the HLD, leaf LLDs own EARS, and a component deep enough to outgrow one doc becomes a sub-HLD (HLD-shaped, owns no EARS) with children beneath it. "HLD" and "LLD" are roles by position; depth-2 (one HLD over flat leaf LLDs) is the default.
- **EARS**: Easy Approach to Requirements Syntax — structured one-line requirements beside each design doc as `{node}-specs.md` in the node's folder under `docs/intent/`. IDs are path-concatenated — the root-to-leaf path of the owning segment plus a number — so a prefix grep gathers a subtree. Markers: `[x]` implemented, `[ ]` active gap, `[D]` deferred.
- **Arrow**: the unidirectional chain from vision to code (HLD → LLDs → EARS → Tests → Code). Strictly a DAG of intent.
- **Arrow segment**: the territory owned by one leaf LLD — the LLD itself, its spec file, and the tests and code whose `@spec` annotations name its EARS IDs. The boundary is the leaf prefix. Cascade runs free within a segment and into every segment that relies on what changed; a change that would decide something new for another segment pauses for the user.
- **Cascade**: propagating a change downstream through the arrow so adjacent levels stay coherent.

### Code annotations

Annotate code and tests with `@spec` comments citing EARS IDs:

```
// @spec AUTH-UI-001, AUTH-UI-002
```

Place the annotation at the *entry point of the behavior's implementation graph* — the topmost function or module owning the specified behavior, not every helper. When a behavior spans multiple subsystems (UI + API + database, for example), annotate at the entry point in each subsystem. Tests follow the same rule: annotate the test that directly exercises the spec, not every inner assertion.

<!-- vat:agent-instructions -->
## Backlog (VAT)

This project tracks tasks in `backlog/backlog.md` with
[VAT](https://github.com/jmbeach/vat). Use the `vat` commands below to change
a task's ID or status instead of editing its `[...]` markers by hand.

### Adding a task

Add a one-line `- ` bullet above the first `---` line that follows the file's
frontmatter, without an ID. Keep the title to 120 characters or fewer, not counting `[...]` tags; `vat sync` rejects longer ones and changes nothing.
Put any further detail on indented lines directly under the bullet:

```
- rewrite the cache layer
    why: the LRU is thrashing on hot keys
    start with the session cache
```

Then run `vat sync`. It gives each new bullet a permanent ID such as
`[cgd-7k2]`, moves the indented lines into `backlog/items/<id>.md`, and
leaves a link to that file on the bullet. To add detail later, edit the item
file, or indent more lines under the bullet and sync again to append them.

### Working on a task

Read the bullet and its item file, if it has one, before starting.

- `vat start <id>`: claim the task. It fails if someone already has it.
- `vat block <id> <blocker-id>` / `vat unblock <id>`: mark a task as waiting on
  another, or clear that.
- `vat done <id>`: finish the task. This deletes the bullet and its item file,
  and unblocks tasks that were waiting on it.

`vat start` needs your name set once: `vat config set user.name <name>`.
VAT never runs git, so commit backlog changes yourself.
