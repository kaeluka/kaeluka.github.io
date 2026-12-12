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
working against the third criterion. The summarizer needs to learn what its
consumers actually need.

The feedback can be very simple: **a question**.

An evidence-checking agent might ask how large a study's sample was. A
deployment-planning agent might ask which hardware was used. Both consume the
same initial summary, but their questions send the summarizer back to the paper
for different reasons.

```mermaid
flowchart TD
    Paper["Research paper"] --> Summary["Summary<br/>(resumable document agent)"]

    Summary -->|Summary / answer| Evidence["Evidence-checking agent"]
    Summary -->|Summary / answer| Deployment["Deployment-planning agent"]

    Evidence -.->|"Question: how large<br/>was the sample?"| Summary
    Deployment -.->|"Question: what hardware<br/>was used?"| Summary
```

The solid arrows show the downstream flow of summaries and answers. The dashed
arrows show questions flowing back upstream. The consumer isn't merely rating an
output: its question creates new work for the summarizer. What began as a
producer-driven handoff becomes a consumer-driven investigation.

## The summary is a continuation

In this workflow, we pretend to hand off a summary. What we actually hand off is a
**continuation: a resumable computation with input**.

The text is the visible output so far. A downstream question resumes the
computation that produced it, with access to the source and the context needed to
investigate further. The question is not just feedback *about* the output; it is
input *to* that computation.

This changes what we need from the initial summary. It doesn't have to anticipate
every possible downstream question. It can remain selective because the consumer
has a way to ask for missing details. That doesn't relax the requirement for
truth: resuming the computation might mean discovering that the source doesn't
answer the question.

The handoff is therefore more than a string. It includes a way to continue the
work, and the consumer controls when and why that work resumes.

## Many consumers, whose continuation?

This gets more interesting when several agents share a summary. What counts as
complete or relevant is now different for each consumer. The hardware details
might be essential to deployment planning and unnecessary to another analysis.

There are at least two valid ways to handle this:

- **Separate consumers.** Give each consumer its own continuation. Its questions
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
lets consumers drive upstream computation. Once a summary becomes resumable,
choosing who can resume it—and what gets shared when they do—is part of designing
the workflow's control structure.
