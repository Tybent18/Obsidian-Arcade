# Deployment

GitHub Pages is configured to use **GitHub Actions**. The **Deploy arcade to Pages** workflow runs after successful validation or collection-media builds on `main`. No repository variable is required. It can also be run manually from Actions.

Site: https://tybent18.github.io/Obsidian-Arcade/

The initial v0.1.0 release is published only after a successful validation-triggered deployment of the same commit. Subsequent deployments do not recreate that release. Publish future versions explicitly after validation.

README GIFs and repository video links do not depend on Pages.
