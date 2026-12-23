# The harbour classroom

Nijvia includes 80 SQL and 80 Python lessons. Each track has three chapters. Beginner covers lessons 1–28, Intermediate covers 29–55 and Pro covers 56–80. Chapters end with dispatch or shipping quotes, a regional report or invoice batch, and a final harbour audit or ledger project.

Each lesson has a short explanation, an example, a knowledge check and a separate executable task. Choose a port to follow matches across tables. Click fields or keywords in the SQL editor to inspect a selection or a sample transformation. The Python guided examples include a trace of executed lines and selected value changes. Edited Python and independent exercises execute the submitted program directly. Retry without penalty.

## Placement and rewards

The six-question assessment contains four concept checks and two executable problems. Scores of 0–2, 3–4 and 5–6 recommend the three chapters respectively. Placement scores guide study only and do not grant XP. Skipped lessons remain open. The daily task rotates through the current chapter. Open Progress to see it, chapter counts, streak and earned achievements.

## Runtime specifics

SQLite runs through the bundled sql.js 1.13.0. Every submission gets fresh fixtures. The classroom uses SQLite date modifiers, dynamic typing and integer division where both operands are integers. LIMIT syntax and query plans vary by database. RIGHT and FULL OUTER JOIN require [SQLite 3.39 or later](https://www.sqlite.org/releaselog/3_39_0.html). Writes are enabled only on designated lessons and are discarded after each run. Use at most 100 result rows, 32 columns, eight statements in a write exercise, and 12,000 input characters.

Python uses the supplied MicroPython WASM runtime and its built-in modules. The editor supplies a value named data. It changes between checks, so write code that uses it. File lessons use temporary in-memory files. Full CPython, pip, native packages and negative-step string slicing are outside this runtime.

The grader executes answers against three datasets or inputs. SQL compares column counts and row values, preserving duplicates and checking order where requested. A few exercises require a particular SQL construct or alias. Python compares trimmed output and checks selected named constructs. This accepts many equivalent programs but cannot prove the intent of every submission. Fixed fixtures and public reference solutions cannot support high-stakes assessment.

## Add or extend a course

1. Edit the appropriate file in `src/lessons/`. The first comment documents each field. SQL uses one record per line with pipes separating fields. Python uses the ↵ character for code line breaks and references named input presets. Supply three meaningful inputs, a worked example, a different task, a valid solution and distinct quiz choices.
2. Preserve existing zero-based lesson indices as durable identifiers. Append new lessons or write a versioned mapping before reordering. Update chapter boundaries, size limits, the private progress schema and tests together.
3. For a new language, add its runnable content and assessment selection in `src/registry.mjs`, the progress model, a disposable worker, runtime bundle configuration, source visualisation and test fixtures. Add the runtime to the worker dispatcher and offline asset list. The catalogue is generated from the registry. Keep unfinished courses out of it.
4. Test the guided and practice examples, equivalent programs, incorrect attempts, varied inputs, timeouts and reset behaviour. Only first completion earns XP.
