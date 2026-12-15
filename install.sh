#!/bin/sh
# Installs the abould-design skill and its agents for the current user.
set -e
src="$(cd "$(dirname "$0")" && pwd)"
dest="$HOME/.claude/skills/abould-design"
mkdir -p "$dest" "$HOME/.claude/agents"
[ "$src" = "$dest" ] || cp -R "$src/." "$dest/"
for f in "$src"/agents/abould-*.md; do cp "$f" "$HOME/.claude/agents/"; done
echo "Installed to $dest"
echo "Restart Claude Code, connect the Figma connector, then type /abould-design and attach your requirement."
