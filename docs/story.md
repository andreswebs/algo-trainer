# The story

I started this repo on January 10, 2026 to test the capabilities of Cursor with the (then) recently released `Claude Opus 4.5` model, which had come out in November 2025, and to investigate orchestrating multiple agents in parallel. This was essentially an experiment for `$WORK`, but it turned out to be a useful pedagogical tool for me. The story is as follows.

I had recently started on a project which gave me access to Cursor and `Claude Opus 4.5`, and I felt I needed a deep dive into their capabilities.

This repo began as a fork of [karote00/local-leetcode-trainer](https://github.com/karote00/local-leetcode-trainer), which I found when looking for a way to run LeetCode problems locally.

I began testing how well Cursor with `Opus 4.5` could convert the original repo to Deno + TypeScript and implement various improvements to the CLI. I began with a couple of careful planning and research sessions, creating new specs as output. When I was ready, I started to spin up agents in parallel in YOLO mode. This approach quickly exhausted my available credits for the model, and at this point I switched tools. The experience was boring and tiring, watching the agents grind through my task list, and then reviewing a lot of output. I soon lost focus. This was day 2 of the experiment.

On the next day, after I had exhausted my tokens for Cursor, I switched to other tools. First I briefly tried `Gemini 3 Pro` through the Goose CLI. It gave me slightly worse results than `Opus 4.5` (for example, it insisted on overwriting the Serena memory files with crap related to the current task), and I was quickly rate-limited.

Then I went on with GitHub Copilot using `Claude Sonnet 4`, but the output was even worse than that of the two previous models (it made more mistakes, had more failed tests, backed itself into a corner, and made me start from scratch on a feature one time). At this point, I stopped caring and stopped reading attentively through the generated code, and just started vibing the whole thing. I started a new approach:

I had already been planning each major sub-system before implementing it, using `Opus 4.5` to produce a `tasks.md` file with small tasks that could be parallelized. Then I started assigning those as issues directly to the Copilot remote agent on GitHub. I made sure everything passed linting and had some test coverage, but didn't bother to read the details. I just briefly skimmed the PRs before merging.

By January 17, the agent had completed 46 issues this way, but orchestrating the multiple PRs turned out to be as boring as the previous approach, so I stopped there and finished the remaining tasks working synchronously with Cursor over the next few days.

Fast forward to October 2026. I had only touched the project occasionally since January - added some shell tests and a run command to build and run C++ solutions. By then `Claude Opus 5.5` was out, and Deno announced it was being bought by Cloudflare and the runtime would only be maintained by another six months. So I used `Opus 5.5` and Claude Code to migrate the project from Deno to Bun, which took only a day to complete.

Fast forward again, to December 30: added various fixes, cleaned up the code a bit, added a full curriculum... and rewrote it in Rust. The rest is history.
