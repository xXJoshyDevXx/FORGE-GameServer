# FORGE readiness and operating plan

This fork is FORGE, not the upstream owner's machine. Do not use upstream local paths, live ports, issue permissions or deployment commands without configuring them for FORGE.

## Before starting local work
- Confirm repository Issues are enabled and Actions can create pull requests. The native workflow accepts owner-authored issues and comments only. Public reports require owner triage; never run arbitrary public PR code on a personal runner.
- Run gh auth status, ollama list, and ollama ps. Verify the configured model and context are available.
- Register the dedicated runner with scripts/install-forge-gameserver-runner.ps1. Check repository runner status with gh api repos/xXJoshyDevXx/FORGE-GameServer/actions/runners --jq '.runners[] | {name,status,busy}'.
- Avoid simultaneous Ollama requests from FORGE and FORGE-GameServer on the same GPU until a shared scheduler is configured.
- Inventory installed game builds, SDKs, matching PDBs and read-only IDA/MCP tools. Do not assume upstream paths exist.
- Configure an isolated test backend and one headless server at a time. Never launch clients or modify installed game folders.

## Verification
The native workflow proposes a bounded exact-anchor patch and compiles all three DLLs on hosted Windows before opening a draft PR. It does not yet run headless boots, automatically merge, retry compiler failures, or deploy. A successful compile is not a gameplay test. Keep issues open until verified. Report missing evidence and unsupported changes.

## Integration backlog
Durable cross-repository queue and deduplication, shared GPU lock, source investigation with SDK evidence, compiler feedback retry, regression boot harness, trusted PR review and merge, release verification and launcher integration. Preserve FORGE custom bot and admin requirements rather than adopting upstream feature exclusions blindly.
