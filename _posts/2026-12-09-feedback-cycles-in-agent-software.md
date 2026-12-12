---
layout: post
title: "Feedback cycles in agent software"
date: 2026-12-09 00:26:08 +0100
permalink: /feedback-cycles-in-agent-software/
---

Agent workflows are often mostly DAG-shaped. One agent produces something,
another consumes it, and work moves downstream. A deep research workflow might
have an agent read a document, summarize it, and pass the summary to other agents.

But adding a feedback cycle can change more than the quality of an intermediate
result. It can invert control: the agent consuming a result gets to decide what
the agent producing it should do next.

## What makes a good summary?

Consider the agent summarizing a document. Its summary should:

1. Be true to the source.
2. Be complete with respect to downstream usage.
3. Contain only what downstream will consume.

The first criterion concerns the relationship between the summary and the
source. The other two depend on the consumer. A fact can be accurately summarized
and still be irrelevant to the task. An omitted detail can look unimportant until
another agent needs it.

Adding more detail isn't a general solution. It might help completeness while
working against the third criterion. We could instead teach the summarizer what
each consumer needs—but that creates a damaging coupling. Its prompt now has to
account for every consumer, present and future. Adding a consumer means revisiting
the summarizer and re-evaluating its output against all consumers, not just the
new one: a change that helps one might omit something another needs or add noise
to its input.

For a fixed set of consumers, this is a maintenance problem. For a composable
system of agents, it is a fundamental limitation. A truly reusable summarizer
has to assume an **open world of consumers**: agents whose tasks and requirements
were not known when its prompt was written. There is no complete list of those
requirements to encode, and no final round of evaluation that closes the problem.

Under the quality criteria above, a static prompt producing a fixed summary
without consumer input can **never suffice** for a truly reusable summarizer.
Any omitted detail might be essential to a future consumer; including every
detail instead violates the requirement to include only what that consumer will
use. This isn't something a better prompt can fix. The missing information is
what an unknown consumer will need.

The summarizer therefore cannot be responsible for anticipating every use of its
output. Each consumer should own its requirements and be able to request what is
missing at the point of use. Those requirements become inputs to an interaction, rather than
an ever-growing list embedded in the summarizer's prompt.

The feedback cycle makes that possible. Its input can be very simple:
**a question**.

An evidence-checking agent might ask how large a study's sample was. A
deployment-planning agent might ask which hardware was used. Both consume the
same initial summary, but their questions send the summarizer back to the paper
for different reasons.

```mermaid
flowchart TD
    Paper["Research paper"] --> Summary["Summarizer<br/>(can answer follow-up questions)"]

    Summary -->|Summary / answer| Evidence["Evidence-checking agent"]
    Summary -->|Summary / answer| Deployment["Deployment-planning agent"]

    Evidence -.->|"Question: how large<br/>was the sample?"| Summary
    Deployment -.->|"Question: what hardware<br/>was used?"| Summary
```

The solid arrows show the downstream flow of summaries and answers. The dashed
arrows show questions flowing back upstream. The consumer isn't merely rating an
output: its question creates new work for the summarizer. What began as a
producer-driven handoff becomes a consumer-driven investigation.

## Should consumers learn from each other?

This gets more interesting when several agents share a summary. What counts as
complete or relevant is now different for each consumer. The hardware details
might be essential to deployment planning and unnecessary to another analysis.

There are at least two valid ways to handle this:

- **Separate consumers.** Give each consumer its own conversation. Its questions
  specialize its view of the document without introducing other consumers'
  concerns into that conversation.
- **Let consumers learn from each other.** Let questions and discoveries feed
  into shared context or an updated shared summary. One consumer's investigation
  can then inform another's, but it can also introduce irrelevant detail or steer
  their shared context toward one consumer's concerns.

Neither choice follows automatically from calling the output a "summary". We
have to decide whether we want clean separation or cross-consumer learning. The
same apparent fan-out in a DAG can hide either implementation.

A feedback cycle is thus not merely a mechanism for improving an artifact. It
lets consumers direct further work upstream. Choosing who can ask follow-up
questions—and who sees the answers—is part of deciding how the agents work
together.
