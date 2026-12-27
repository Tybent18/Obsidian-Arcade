# Deployment

Site: https://tybent18.github.io/Obsidian-Arcade/

Pages deploys only after successful **Validate arcade** on main, using the exact workflow head SHA. Stale runs are skipped if main has advanced. To redeploy, run Validate arcade on main; no unvalidated manual deploy path. The v0.1.1 release job runs only after successful deployment of the validated snapshot and is idempotent. Future versions require explicit release configuration.

## Branch rules (owner setup)
In Settings → Rules → Rulesets, target main; require pull requests and the **validate** status check, block force pushes and deletion. Require branches to be up to date before merging. For a solo maintainer, do not require an additional reviewer unless available. Set enforcement to Active after confirming checks are recognized. The media workflow uploads artifacts instead of pushing directly to main, so it needs no bypass. The connected API cannot configure repository rules.
