# VuePilot — Product Specification & Technical Blueprint

**Document Version:** 0.1.0  
**Status:** Initial Product & Architecture Specification  
**Project Type:** Open Source Developer Experience Ecosystem  
**Primary Framework:** Vue 3  
**Language:** TypeScript  
**Architecture:** Modular Monorepo  
**Initial Interface:** Browser DevTools  
**AI Strategy:** Optional and Modular  
**License Proposal:** MIT

---

# 1. Project Overview

## 1.1. Product Name

**VuePilot**

Working product name. Brand, domain, GitHub organization, and npm package availability must be checked before public release.

## 1.2. Product Description

VuePilot is an Open Source Developer Experience (DX) ecosystem designed to improve the experience of developing applications with Vue.js.

It provides developers with tools to understand, inspect, debug, analyze, and improve their Vue applications.

VuePilot targets both beginner and professional developers through an adaptive user experience.

The product should make Vue development easier to understand for beginners while providing detailed technical insights and advanced debugging capabilities for experienced developers.

## 1.3. Product Vision

**A Better Way to Develop with Vue.**

Make Vue development more understandable, productive, and enjoyable.

VuePilot should become a natural part of the Vue development workflow rather than another complicated tool developers have to learn.

## 1.4. Core Philosophy

VuePilot is built around three principles:

1. **Simplicity:** Easy installation, intuitive interface, and minimal configuration.
2. **Depth:** Advanced technical information must remain accessible whenever needed.
3. **Extensibility:** Developers must be able to customize and extend the ecosystem.

The product must not replace the developer's ability to understand and solve problems. It should improve that ability.

---

# 2. Target Audience

VuePilot serves three primary user groups.

## 2.1. Beginners

Developers who are learning Vue or have limited experience with its ecosystem.

Their main challenges:

- Understanding Vue reactivity.
- Understanding component relationships.
- Learning Props, Emits, Slots, and Lifecycle.
- Understanding why components update.
- Finding the source of unexpected behavior.
- Understanding errors and debugging workflows.

VuePilot should provide:

- Simple explanations.
- Contextual learning.
- Step-by-step insights.
- Visual representation of component relationships.
- Clear explanations of recorded runtime events.
- Practical guidance without overwhelming the user.

## 2.2. Intermediate Developers

Developers who already work with Vue but want to improve their productivity.

Their needs:

- Faster debugging.
- Better application visibility.
- Understanding event sequences.
- Inspecting component behavior.
- Finding suspicious runtime patterns.
- Understanding application state changes.

## 2.3. Professional Developers

Experienced Vue developers working on complex applications.

Their needs:

- Detailed runtime information.
- Advanced event inspection.
- Reactive dependency insights.
- Timeline filtering.
- Performance analysis.
- Custom debugging workflows.
- Exportable traces.
- Plugin and adapter development.

---

# 3. Product Principles

These principles must guide all architectural and UX decisions.

| Principle | Description |
|---|---|
| Zero Configuration | The simplest workflow should require minimal setup. |
| Adaptive UX | Information density should adapt to the selected experience level. |
| Progressive Disclosure | Advanced information should appear when needed. |
| Performance First | Runtime overhead must remain measurable and controlled. |
| Privacy First | No external data transmission by default. |
| Framework Native | Prefer official Vue APIs and supported integration points. |
| Extensible Core | The architecture must support future modules and plugins. |
| Open Source First | Community participation must be a core product feature. |
| No False Intelligence | Observed facts and inferred explanations must remain distinguishable. |

A particularly important rule:

VuePilot must never claim that an event caused another event unless the available runtime information supports that relationship.

---

# 4. Product Positioning

VuePilot should not simply recreate existing Vue development tools.

Existing tools such as Vue DevTools already provide important capabilities:

- Component inspection.
- State inspection.
- Timeline.
- Router integration.
- Pinia integration.
- Performance-related debugging.

VuePilot should differentiate itself through:

1. Guided debugging.
2. Contextual explanations.
3. Beginner-friendly developer experience.
4. Connected runtime traces.
5. Extensible workflows.
6. Community-driven integrations.

## 4.1. Product Differentiation

| Existing Tool Capability | VuePilot Opportunity |
|---|---|
| Component inspection | Explain component behavior and relationships |
| State inspection | Explain observable state changes |
| Timeline | Connect related events into understandable traces |
| Technical debugging | Guided debugging experience |
| Static information | Contextual learning |
| General-purpose tools | Customizable developer workflows |

These are strategic opportunities, not claims that existing tools lack every related capability.

Before implementing any feature, evaluate whether Vue DevTools already provides it and whether VuePilot can deliver meaningful additional value.

---

# 5. Product Architecture and Main Areas

The long-term VuePilot ecosystem consists of four main areas.

## 5.1. Understand

Help developers understand their Vue applications.

Potential features:

- Component Explorer.
- Component Relationships.
- Props Inspector.
- Emits Inspector.
- Slots Inspector.
- State Inspection.
- Application Overview.
- Contextual Explanations.

## 5.2. Debug

Help developers identify and understand problems.

Potential features:

- Event Timeline.
- Reactive Change Tracking.
- Component Update Tracking.
- Error Inspection.
- Guided Trace Analysis.
- Trace Export.
- Bug Reproduction.

## 5.3. Improve

Help developers improve application quality and development speed.

Potential features:

- Performance Insights.
- Suspicious Update Detection.
- Repeated Event Detection.
- Custom Rules.
- Development Recommendations.

## 5.4. Extend

Allow the community to expand VuePilot.

Potential features:

- Plugin API.
- Custom Adapters.
- Custom Event Types.
- External Integrations.
- MCP Integration.
- Community Plugin Registry.

These four areas define the long-term vision. They must not all be implemented in the MVP.

---

# 6. Adaptive User Experience

Adaptive UX is one of the most important product differentiators.

VuePilot must provide one product with multiple information levels instead of separate products for beginners and professionals.

## 6.1. Experience Levels

Three initial levels are proposed.

### Beginner

Prioritize:

- Simple explanations.
- Contextual learning.
- Important information only.
- Visual relationships.
- Basic debugging workflows.

Example:

"The quantity changed from 2 to 3. Components that depend on this value may need to update."

### Standard

Prioritize:

- Practical technical information.
- Short explanations.
- Component relationships.
- Event sequences.
- Useful debugging details.

### Advanced

Prioritize:

- Full available event payloads.
- Technical metadata.
- Event filtering.
- Reactive dependency information.
- Source locations.
- Advanced trace inspection.
- Custom workflows.

## 6.2. UX Requirements

- Users can manually switch between experience levels.
- The selected level must persist across sessions.
- Advanced information must never be inaccessible.
- Beginners must not be overwhelmed by unnecessary details.
- Switching levels must not change the underlying collected data.
- The interface must distinguish observed information from inferred information.

The experience level is a presentation preference, not an assessment of the developer's ability.

---

# 7. MVP Scope

The MVP must focus on one coherent workflow:

**Understand an application, inspect a component, observe its behavior, and understand recorded events.**

The initial MVP consists of four main areas.

## 7.1. Overview

Purpose: Provide a quick overview of the connected Vue application.

Initial features:

- Connection status.
- Vue version.
- Application information.
- Detected component count.
- Tracked event count.
- Recent activity.
- Adapter status.

## 7.2. Inspector

Purpose: Inspect components and understand their available runtime information.

Initial features:

- Component identification.
- Component hierarchy where supported.
- Parent and child relationships.
- Props inspection.
- Emits information where available.
- Component lifecycle information.
- Available state inspection.
- Source location where available.

## 7.3. Trace

Purpose: Display recorded runtime events in chronological order.

Initial event categories:

- Component mounted.
- Component updated.
- Component unmounted.
- Component emitted event.
- Supported reactivity trigger.
- Pinia mutation.
- Runtime error.

Initial features:

- Chronological timeline.
- Event details.
- Basic filters.
- Event source information where available.
- Export trace as JSON.
- Bounded event buffer.

## 7.4. Learn

Purpose: Explain the selected component, concept, or runtime event.

Examples:

- What is this component?
- What is a Prop?
- What is an Emit?
- Why did this component update?
- What does this lifecycle event mean?
- What is the difference between Computed and Watch?

Learn must be contextual.

It is not a separate educational course.

It should explain information related to the developer's current activity.

---

# 8. MVP User Experience

The main interface should remain simple and predictable.

Proposed navigation:

- Overview
- Inspector
- Trace
- Learn

## 8.1. Overview Layout

Display:

- Application connection.
- Basic project information.
- Recent events.
- Adapter availability.

## 8.2. Inspector Layout

Display:

- Component hierarchy.
- Selected component.
- Props.
- Emits.
- Available state.
- Source information.

## 8.3. Trace Layout

Display:

- Timeline.
- Event category.
- Timestamp.
- Component association.
- Event details.
- Filtering controls.

## 8.4. Learn Layout

Display:

- Short explanation.
- Relevant Vue concept.
- Explanation of the selected event.
- Practical example.
- Links to official documentation where appropriate.

Avoid unnecessary panels, complicated navigation, excessive animations, and information overload.

The interface must be usable on typical desktop development screens.

---

# 9. MVP Technical Stack

Proposed technology stack:

| Layer | Technology |
|---|---|
| Language | TypeScript |
| UI Framework | Vue 3 |
| Build System | Vite |
| Package Manager | pnpm |
| Monorepo | pnpm Workspaces |
| DevTools Integration | @vue/devtools-api |
| State Management | Pinia for VuePilot UI |
| Unit Testing | Vitest |
| E2E Testing | Playwright |
| Documentation | VitePress |
| Linting | ESLint |
| Formatting | Prettier |

Use stable versions compatible with the supported Vue and DevTools APIs.

Do not select dependencies without evaluating their maintenance status, compatibility, license, and actual necessity.

---

# 10. High-Level Technical Architecture

The architecture consists of five logical layers.

## 10.1. Vue Application

The developer's application.

VuePilot must not require developers to restructure their applications.

## 10.2. Runtime Adapter

Responsible for collecting available information from the Vue application.

Responsibilities:

- Vue Lifecycle instrumentation.
- Component information.
- Supported rendering information.
- Supported reactive tracking.
- Pinia integration.
- Event normalization.

## 10.3. Event Transport

Responsible for transferring events to the DevTools integration.

Responsibilities:

- Event communication.
- Connection lifecycle.
- Buffering.
- Ordering.
- Disconnect handling.
- Reconnection where supported.

## 10.4. Core

Independent from the UI.

Responsibilities:

- Event model.
- Event normalization.
- Event processing.
- Trace storage.
- Filtering.
- Correlation.
- Rules.
- Data retention.

## 10.5. DevTools UI

Responsible for developer interaction.

Responsibilities:

- Overview.
- Inspector.
- Timeline.
- Learn.
- Settings.
- Export.

---

# 11. Proposed Monorepo Structure

Initial proposed structure:

```text
vuepilot/
│
├── packages/
│   ├── core/
│   │   ├── src/
│   │   │   ├── events/
│   │   │   ├── trace/
│   │   │   ├── store/
│   │   │   ├── rules/
│   │   │   └── index.ts
│   │   └── package.json
│   │
│   ├── vue-adapter/
│   │   ├── src/
│   │   │   ├── lifecycle/
│   │   │   ├── components/
│   │   │   ├── reactivity/
│   │   │   └── index.ts
│   │   └── package.json
│   │
│   ├── pinia-adapter/
│   │   ├── src/
│   │   └── package.json
│   │
│   ├── devtools/
│   │   ├── src/
│   │   │   ├── inspector/
│   │   │   ├── timeline/
│   │   │   ├── settings/
│   │   │   └── index.ts
│   │   └── package.json
│   │
│   └── ui/
│       ├── src/
│       │   ├── components/
│       │   ├── layouts/
│       │   └── composables/
│       └── package.json
│
├── apps/
│   ├── playground/
│   └── docs/
│
├── examples/
│   ├── basic-vue/
│   └── pinia-app/
│
├── tests/
│   ├── integration/
│   └── fixtures/
│
├── pnpm-workspace.yaml
├── package.json
├── tsconfig.json
├── eslint.config.js
├── README.md
└── LICENSE
```

Important:

This is a proposed logical structure.

Do not create unnecessary packages or abstractions.

Only independently reusable and maintainable modules should become separate packages.

The public npm package structure must be decided after the first technical validation.

---

# 12. Event Data Model

A shared event contract is essential.

All adapters must normalize their output into a common event model.

Proposed TypeScript interface:

```ts
export interface VuePilotEvent {
  id: string

  type: EventType

  timestamp: number
  sequence: number

  appId: string
  componentId?: string

  source?: {
    file?: string
    line?: number
    column?: number
  }

  payload: Record<string, unknown>

  metadata?: {
    adapter: string
    confidence?: 'exact' | 'inferred'
  }
}
```

Initial event types:

```ts
export type EventType =
  | 'component:mounted'
  | 'component:updated'
  | 'component:unmounted'
  | 'component:emit'
  | 'reactivity:triggered'
  | 'pinia:mutation'
  | 'router:navigation'
  | 'runtime:error'
```

Not all event types must be implemented in the MVP.

Each event must:

- Have a unique ID.
- Have a reliable sequence within its session.
- Include its source adapter.
- Avoid unnecessary payload data.
- Support filtering.
- Support bounded storage.
- Preserve the distinction between observed and inferred information.

Use monotonic timing for ordering where possible. Wall-clock timestamps are for display, not the sole ordering mechanism.

---

# 13. Vue Reactivity Tracking Strategy

This is one of the most technically sensitive areas.

Do not attempt to instrument Vue's internal reactivity implementation through unsupported private APIs in the MVP.

Investigate the official Vue APIs first.

Potential APIs include:

- onRenderTracked
- onRenderTriggered
- onMounted
- onUpdated
- onUnmounted
- Component instance public inspection APIs
- Supported DevTools hooks

Important limitations:

- Render tracking hooks do not provide a complete global history of all Ref and Computed changes.
- Lifecycle hooks do not identify the exact cause of every component update.
- Component updates and reactive triggers are not necessarily equivalent.
- Not every internal Vue operation is observable through public APIs.

The implementation must clearly identify which information is directly observed.

Do not label a suspected cause as a confirmed cause.

Use a staged implementation:

| Tracking Level | Information | Priority |
|---|---|---|
| Lifecycle | Mount, Update, Unmount | MVP |
| Component | Available component information | MVP |
| Render Tracking | Supported render dependencies and triggers | MVP validation |
| Pinia | Store changes and actions | MVP |
| Global Reactivity | Deep global reactive tracking | Future investigation |

---

# 14. Vue DevTools Integration

The initial strategy is to investigate integration through the official Vue DevTools Plugin API.

Documentation:

https://devtools.vuejs.org/plugins/api

Potential API:

```ts
setupDevToolsPlugin(...)
```

The initial integration should investigate:

- Registering a Vue DevTools plugin.
- Creating a custom inspector.
- Creating a custom timeline layer.
- Reading supported component information.
- Displaying custom event data.
- Connecting application-side instrumentation.

The exact implementation must follow the currently supported API and version compatibility.

Do not build an independent browser extension before validating whether the official DevTools integration can support the MVP.

## 14.1. Installation Experience

The desired developer experience should be simple.

Proposed usage:

```ts
import { createApp } from 'vue'
import { createVuePilot } from 'vuepilot'

import App from './App.vue'

const app = createApp(App)

app.use(createVuePilot({
  mode: 'adaptive',
  tracing: true
}))

app.mount('#app')
```

This is a proposed API, not a finalized public contract.

The implementation must evaluate whether this setup is actually required or whether a simpler automatic integration is possible.

The simplest supported setup should be preferred.

---

# 15. Pinia Integration

Pinia is an important part of the Vue ecosystem.

The initial Pinia adapter should investigate:

- Store registration.
- Store IDs.
- State changes.
- Actions.
- Mutation subscriptions.
- Relevant event relationships.

The adapter must not require changes to existing application stores.

Pinia support should be modular.

Core must not depend directly on Pinia.

---

# 16. Adaptive Explanation Engine

The Learn experience should not depend on AI.

The initial version should use deterministic explanations.

For example:

Event:

```ts
{
  type: 'component:updated',
  componentId: 'CartSummary'
}
```

Beginner explanation:

"The CartSummary component was updated."

Standard explanation:

"CartSummary completed a component update cycle."

Advanced explanation:

Display the available technical event metadata and associated trace information.

Only provide additional causal explanations when the trace contains enough evidence.

Future explanation engine architecture:

```text
Explanation Engine
│
├── Static Explanations
├── Contextual Rules
├── Event Relationships
└── Optional AI Provider
```

AI must remain optional.

The product must work fully without an AI API key or external AI service.

---

# 17. AI Strategy

Potential future capabilities:

1. Explain: Explain selected runtime events.
2. Analyze: Analyze recorded traces.
3. Suggest: Suggest debugging steps.
4. Summarize: Generate a human-readable debugging report.

AI integration must be modular.

Potential architecture:

```text
VuePilot Core
      |
Explanation Interface
      |
AI Adapter
      |
Provider Interface
      |
Optional AI Provider
```

Requirements:

- No mandatory external API.
- No automatic data transmission.
- Explicit user consent.
- Configurable providers.
- Data minimization.
- Clear separation between facts and generated hypotheses.

AI must not be a dependency of the Core.

---

# 18. Privacy and Security

Privacy is a core product requirement.

Initial requirements:

- Development-only operation by default.
- No external telemetry by default.
- No external data transmission without explicit consent.
- Sensitive value masking.
- Bounded trace storage.
- Session clearing.
- Pause and resume.
- Production build safety.
- Explicit AI data-sharing controls.

Never assume application state is safe to export.

Trace exports must support sanitization.

Avoid collecting entire application objects when only a small piece of information is required.

Avoid retaining references that could prevent garbage collection.

---

# 19. Performance Requirements

Performance is critical.

The tool must not negatively affect normal development workflows.

Initial technical requirements:

- Bounded event buffers.
- Efficient event normalization.
- Batched event processing where appropriate.
- Avoid unnecessary deep cloning.
- Avoid excessive object serialization.
- Avoid retaining component instances unnecessarily.
- Pause and resume functionality.
- Configurable trace limits.
- Production build protection.

A proposed initial benchmark target is less than 5% overhead in a defined benchmark scenario.

This is a target to validate, not an established performance guarantee.

Benchmark against:

1. The application without VuePilot.
2. The application with VuePilot connected.
3. The application with tracing disabled.
4. The application with tracing enabled.

Measure CPU, memory, rendering behavior, and event throughput.

---

# 20. Compatibility Strategy

Initial target:

- Vue 3.
- TypeScript.
- Vite.
- Chromium-based browsers.
- Official Vue DevTools integration.

Vue 3.5 can be used as an initial validation target, but the supported version range must be decided after compatibility testing.

Future targets:

- Additional Vue 3 versions.
- Nuxt integration.
- Firefox.
- Additional browser environments.

Do not claim compatibility without automated tests.

---

# 21. MVP Definition of Done

The MVP is not complete until these requirements are validated.

| Requirement | Acceptance Criteria |
|---|---|
| Installation | Clear and working setup instructions |
| Connection | VuePilot can detect and connect to a supported Vue app |
| Overview | Displays basic application information |
| Inspector | Displays supported component information |
| Timeline | Displays captured events in chronological order |
| Reactivity | Displays only supported and verifiable tracking information |
| Beginner Mode | Provides clear contextual explanations |
| Standard Mode | Provides practical technical details |
| Advanced Mode | Provides available detailed metadata |
| Export | Generates valid JSON traces |
| Privacy | No unauthorized external transmission |
| Performance | Passes defined benchmark tests |
| Compatibility | Passes tests for supported environments |

---

# 22. Development Roadmap

The initial development plan consists of six sprints.

## Sprint 1 — Foundation

- Initialize Monorepo.
- Configure pnpm.
- Configure TypeScript.
- Establish build system.
- Define initial Core architecture.
- Define Event Model.
- Create Playground.
- Configure Vitest.

## Sprint 2 — Vue Runtime Integration

- Investigate Vue DevTools Plugin API.
- Build a minimal Vue adapter.
- Connect to a Vue application.
- Capture supported lifecycle events.
- Identify available component information.
- Validate integration limitations.

## Sprint 3 — Trace Engine

- Implement Event Collector.
- Implement Event Normalizer.
- Implement Trace Store.
- Implement bounded Event Buffer.
- Implement supported render tracking.
- Build initial Pinia adapter.

## Sprint 4 — User Experience

- Build Overview.
- Build Inspector.
- Build Timeline.
- Implement Adaptive UX.
- Implement deterministic Learn explanations.
- Implement experience-level settings.

## Sprint 5 — Quality and Testing

- Integration tests.
- Performance benchmarks.
- Memory tests.
- Privacy controls.
- Export functionality.
- Documentation.

## Sprint 6 — Release Candidate

- Internal testing.
- Community feedback.
- Bug fixes.
- Documentation improvements.
- Alpha release.
- Public release preparation.

Estimated duration: approximately six weeks for a focused initial implementation, subject to technical validation and actual development complexity.

---

# 23. Community Strategy

VuePilot must be designed for community participation.

Repository should include:

- README.md
- CONTRIBUTING.md
- CODE_OF_CONDUCT.md
- SECURITY.md
- CHANGELOG.md
- ROADMAP.md
- LICENSE

Initial GitHub issue categories:

- Bug Report
- Feature Request
- Documentation
- Good First Issue
- Help Wanted

Community contribution should be possible at multiple levels:

1. Documentation improvements.
2. Bug fixes.
3. UI improvements.
4. Adapter development.
5. Custom rules.
6. Plugin development.
7. Core contributions.

Feature requests should be reviewed and prioritized based on:

- User impact.
- Product vision.
- Technical complexity.
- Performance impact.
- Maintainability.
- Community demand.

Not every request must be implemented.

---

# 24. Future Ecosystem

The following capabilities are outside MVP scope.

## Vue Replay

Reproduce selected user interactions and application states.

## Performance Insights

Identify suspicious update patterns and performance bottlenecks.

## MCP Integration

Allow coding agents to access explicitly approved VuePilot runtime information.

## AI Assistant

Provide optional contextual explanations and debugging suggestions.

## Plugin Ecosystem

Allow third-party developers to build integrations.

## Team Workflows

Enable sharing and comparing debugging reports.

These features should be designed around the Core architecture but must not delay the MVP.

---

# 25. Technical Risks

The following risks must be investigated before full implementation.

## Risk 1: Product Differentiation

Vue DevTools already provides substantial debugging functionality.

Action:

Identify a specific workflow that VuePilot improves beyond the existing tools.

## Risk 2: Reactivity Visibility

Public Vue APIs may not expose all information needed for deep tracing.

Action:

Build a Proof of Concept and document exactly what can and cannot be observed.

## Risk 3: DevTools Integration Limitations

The official plugin API may impose UI, lifecycle, or communication limitations.

Action:

Validate the integration before designing the complete UI.

## Risk 4: Performance Overhead

Detailed instrumentation can affect application performance.

Action:

Create benchmarks before adding complex tracking.

## Risk 5: Beginner Experience

Excessive technical information can make the product confusing.

Action:

Validate the interface with realistic beginner scenarios.

## Risk 6: Architecture Complexity

An overly abstract Core can slow down development.

Action:

Use modular architecture without introducing unnecessary abstraction layers.

---

# 26. Instructions for Cursor / Claude Code

You are acting as the Senior Software Architect and Lead Engineer responsible for reviewing and implementing VuePilot.

Your task is to turn this specification into a technically validated, maintainable, high-quality Open Source product.

However, do not immediately start implementing every feature.

Follow the stages below.

## Stage 1 — Repository Inspection

First inspect the existing repository.

Determine:

- Whether the repository is empty or contains existing code.
- Existing package manager.
- Existing dependencies.
- Existing TypeScript configuration.
- Existing build configuration.
- Existing project conventions.
- Existing tests.
- Existing documentation.

Do not overwrite existing work without understanding it.

If the repository is empty, propose the initial structure.

## Stage 2 — Technical Research and Validation

Investigate the current official documentation and implementation constraints of:

- Vue 3.
- Vue DevTools Plugin API.
- @vue/devtools-api.
- Vue Lifecycle Hooks.
- onRenderTracked.
- onRenderTriggered.
- Pinia subscriptions.
- Vite Plugin API.

Use official documentation and source code where possible.

Validate:

1. How to register a Vue DevTools plugin.
2. How to register a custom inspector.
3. How to register a custom timeline layer.
4. How application runtime information can be accessed.
5. How component information can be collected.
6. Which lifecycle events can be captured.
7. Which reactivity events can be observed.
8. What information is unavailable through public APIs.
9. What the integration limitations are.
10. How performance can be measured.

Do not invent API capabilities.

Do not use undocumented private Vue internals without explicitly identifying the risk and obtaining approval.

## Stage 3 — Technical Spike

Build a minimal Proof of Concept.

It must demonstrate:

- A real Vue 3 application.
- A VuePilot DevTools integration.
- A custom Inspector.
- A custom Timeline.
- Component identification.
- Supported lifecycle event collection.
- At least one verifiable reactive/render tracking scenario.

Use a simple example application.

The purpose is to validate the architecture, not to create the final product UI.

Create:

`TECHNICAL_SPIKE.md`

Document:

- What works.
- What does not work.
- API limitations.
- Compatibility limitations.
- Performance observations.
- Architectural recommendations.
- Risks.
- Recommended next steps.

## Stage 4 — Architecture Review

Before implementing the complete MVP, present:

1. Recommended repository structure.
2. Dependency graph.
3. Runtime architecture.
4. Event transport design.
5. Event model.
6. DevTools integration approach.
7. Reactivity tracking strategy.
8. Pinia integration strategy.
9. Privacy architecture.
10. Testing strategy.

Avoid unnecessary abstractions.

Keep the Core independent from UI and framework-specific adapters.

Clearly distinguish confirmed technical facts from proposed design decisions.

## Stage 5 — Implementation

Only after technical validation, implement the MVP in small, testable stages.

Recommended implementation order:

1. Project Foundation.
2. Core Event Model.
3. Vue Runtime Adapter.
4. DevTools Integration.
5. Trace Engine.
6. Overview UI.
7. Inspector UI.
8. Timeline UI.
9. Adaptive Experience.
10. Learn Explanations.
11. Pinia Adapter.
12. Export.
13. Testing and Documentation.

Each stage must have:

- Clear implementation scope.
- Type-safe code.
- Tests.
- Documentation where appropriate.
- No unnecessary dependencies.
- No unverified assumptions.

## Stage 6 — Quality Review

Before considering the MVP complete:

- Run all tests.
- Run TypeScript checks.
- Run linting.
- Build all packages.
- Test the real Vue playground.
- Verify DevTools integration.
- Verify supported events.
- Measure performance.
- Check memory retention.
- Check privacy behavior.
- Validate Beginner and Advanced experiences.

Report known limitations honestly.

---

# 27. Development Rules

The following rules must be respected throughout development.

1. TypeScript strict mode.
2. Prefer simple and maintainable code.
3. Avoid unnecessary abstractions.
4. Avoid unnecessary dependencies.
5. Keep public APIs minimal.
6. Keep Core independent from UI.
7. Keep framework integrations modular.
8. Use official Vue APIs whenever possible.
9. Do not silently depend on private APIs.
10. Do not collect sensitive application information unnecessarily.
11. Do not claim unsupported runtime capabilities.
12. Do not introduce AI as a mandatory dependency.
13. Maintain automated tests.
14. Document architectural decisions.
15. Maintain backward compatibility for published public APIs whenever possible.

Use Architecture Decision Records (ADRs) for major decisions.

Suggested location:

`docs/architecture/decisions/`

---

# 28. First Task

Do not implement the complete VuePilot ecosystem immediately.

Start with:

**Task: VuePilot Technical Feasibility Assessment**

Deliverables:

1. Repository inspection report.
2. Current official API research.
3. Technical feasibility report.
4. Minimal working Proof of Concept.
5. TECHNICAL_SPIKE.md.
6. Recommended MVP architecture.
7. Updated implementation roadmap.

After completing these deliverables, present the findings and wait for approval before proceeding to the full MVP implementation.

---

# 29. Final Product Success Criteria

VuePilot is successful when:

- A beginner can understand important Vue runtime behavior more easily.
- A professional developer can debug faster.
- Developers can access meaningful technical information without unnecessary complexity.
- The tool does not introduce unacceptable performance overhead.
- The Core can support new integrations.
- Community developers can contribute meaningful plugins.
- The product provides real value beyond existing Vue development tools.

**The ultimate goal is not to build another Vue debugging panel.**

**The goal is to make developing with Vue a better experience for everyone.**

---

**VuePilot**

*Understand more. Build faster. Debug smarter.*
# Product Direction Update — Contextual Runtime Understanding

## 0. Authority and Priority

**This section supersedes conflicting statements, assumptions, priorities, and roadmap items in earlier sections of PRODUCT_SPEC.md.**

If any earlier section conflicts with this update, this update takes precedence.

Specifically:

- The primary launch persona is beginner-to-intermediate Vue developers, not three equally weighted audiences.
- Learn is a contextual runtime explanation feature, not a generic Vue documentation browser.
- The five-package architecture is not a day-one requirement.
- `app.use(createVuePilot(...))` is illustrative only, not a finalized installation requirement.
- The previously proposed six-sprint roadmap is provisional and must not trigger full MVP implementation before the Technical Spike receives a Go decision.
- AI, MCP, Replay, and plugin marketplace remain outside the initial scope.

Earlier sections should be interpreted in accordance with this update.

## 1. Core Product Definition

This project is not intended to be another Vue DevTools clone.

Its primary purpose is to help developers understand why a Vue component updated, what observable runtime events preceded that update, and what can or cannot be concluded from the available runtime information.

The key success criterion is:

A beginner should be able to say:

"I understand why this component updated."

Seeing a list of lifecycle events is not sufficient.

## 2. Primary User Persona

The initial target user is a beginner-to-intermediate Vue developer who can build Vue applications but does not fully understand reactivity, component updates, and runtime behavior.

Advanced developers must retain access to technical details, but the initial UX should optimize for this primary persona.

## 3. Killer Workflow

Build the initial experience around:

**Why did this component update?**

The workflow should demonstrate:

1. Parent and Child component mounting.
2. A Prop changing in the Parent.
3. A Pinia state mutation.
4. A Child component updating.
5. A runtime error occurring.
6. A contextual explanation connecting observable events.

The interface must distinguish:

- Verified runtime facts.
- Temporal correlations.
- Inferred explanations.
- Unknown or unavailable information.

Never claim a causal relationship without sufficient evidence.

## 4. Prop Change Tracking and Fallback Strategy

Directly observing every Prop change is not a guaranteed capability.

The Technical Spike must investigate whether reliable Prop change observations are possible through supported public APIs and the official DevTools Plugin API.

Use the following evidence levels:

### Level A — Direct observation

The Prop change is directly observed and its previous and next values can be reliably identified.

The explanation may state that the Prop changed.

### Level B — Indirect correlation

Direct Prop change observation is unavailable, but the system observes:

- A Parent component update.
- A subsequent Child component update.
- A compatible component relationship.
- A meaningful temporal relationship.

The explanation must explicitly describe this as a correlation, not a proven cause.

Example:

"The Parent updated shortly before this Child component updated. A Prop change may be involved, but this session does not provide enough information to confirm it."

### Level C — Insufficient evidence

Neither a direct Prop observation nor a sufficiently meaningful correlation is available.

The UI must state that the reason could not be determined from the available runtime information.

Do not fabricate an explanation to make the workflow appear successful.

### Alternative workflow

If reliable Prop tracking is not technically feasible, the fixed scenario must still be evaluated using:

Parent update → Child update → Pinia mutation → Child update

The product should demonstrate the value of contextual runtime understanding using the strongest verifiable evidence available.

The inability to directly observe Prop changes is a technical limitation to document, not automatically a reason to reject the entire product.

## 5. Contextual Explanation

Explanations must be generated from events and state observations in the current debugging session.

Do not turn the Learn section into a generic Vue documentation browser.

A useful explanation should answer:

- What happened?
- Which component was affected?
- What observable change preceded the update?
- Why might that change lead to a render?
- How confident are we?
- What information is unavailable?

## 6. MVP Scope

Required:

- Vue application connection.
- Component identification.
- Supported lifecycle events.
- Prop change observations where technically supported.
- Pinia mutation observations.
- Runtime error context.
- Session-based event timeline.
- Contextual explanations.
- Clear confidence and uncertainty indicators.

Explicitly excluded from MVP:

- AI assistant.
- MCP integration.
- Visual replay.
- Plugin marketplace.
- Team collaboration.
- Five-package architecture from day one.

## 7. Technical Spike

Do not start full implementation.

First implement a minimal proof of concept for the fixed runtime scenario.

Investigate the current official Vue DevTools Plugin API and public Vue APIs.

Document:

- What can be observed reliably.
- What cannot be observed using supported public APIs.
- Whether Prop changes can be tracked accurately.
- Whether fallback correlation is technically useful.
- Whether event relationships can be established.
- Whether a useful contextual explanation can be produced.
- What installation friction remains.
- Whether the DevTools integration provides sufficient UI and communication capabilities.

Prefer zero-config or automatic integration where technically feasible. Do not introduce `app.use()` as a mandatory step without evaluating alternatives.

## 8. Go / No-Go Decision

Evaluate the spike using the following criteria:

1. Can the tool identify the affected component?
2. Can it collect reliable runtime events?
3. Can it connect events without inventing causal relationships?
4. Can it produce a contextual explanation more useful than a raw event timeline?
5. Does the fallback workflow remain useful if direct Prop tracking is unavailable?
6. Is the installation and integration approach practical?

A missing direct Prop observation does not automatically mean No-Go.

However, if the system cannot provide meaningful contextual understanding beyond a raw event timeline, the product direction must be reconsidered.

Before full MVP implementation, produce `TECHNICAL_SPIKE.md` containing evidence, limitations, architecture recommendations, and a Go / No-Go recommendation.

Do not implement AI, MCP, Replay, or a plugin marketplace during this stage.