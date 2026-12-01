#!/bin/zsh
# Publie la maquette sur GitHub Pages (test, non indexé) : https://ncheikha-bot.github.io/le-cabanon-dakar/
# Usage : zsh _source/publier-test.sh "message"   (depuis maquette-C-horizon/)
set -e
SITE=$(cd "$(dirname "$0")/.." && pwd)
D=${TMPDIR:-/tmp}/le-cabanon-dakar-deploy
[ -d "$D/.git" ] || git clone -q https://github.com/ncheikha-bot/le-cabanon-dakar.git "$D"
cd "$D" && git pull -q
rm -rf assets images en *.html _source
cp -R "$SITE"/assets "$SITE"/images "$SITE"/en "$SITE"/*.html .
# Générateur + carte Orkestro : la tâche GitHub « Carte Orkestro » régénère le site toutes les 30 min
rsync -a --exclude "__pycache__" "$SITE"/_source ./
# La tâche planifiée exige un accès GitHub avec le droit « workflow » (gh auth refresh -s workflow)
if gh auth status 2>&1 | grep -q "workflow"; then mkdir -p .github/workflows && cp "$SITE"/_source/deploy/carte-orkestro.yml .github/workflows/; else echo "⚠ synchro auto non installée : lancez  gh auth refresh -h github.com -s workflow"; fi
for f in *.html en/*.html; do sed -i '' 's#<meta charset="utf-8">#<meta charset="utf-8">\n<meta name="robots" content="noindex, nofollow">#' "$f"; done
git add -A
if git diff --cached --quiet; then echo "rien à publier"; else git commit -qm "${1:-Mise à jour de la maquette}" && git push -q && echo "✓ publié"; fi
