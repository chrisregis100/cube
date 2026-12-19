---
name: pr
title: Pull request
agents:
  - devops
artefact: pr.md
gate: true
---

Fill the pull request from the spec, the test results, and the review. Open it with `gh` when the forge is GitHub and `glab` when it is GitLab. When neither CLI is available, print the title and body and stop. Do not claim a pull request exists unless you have its URL.
