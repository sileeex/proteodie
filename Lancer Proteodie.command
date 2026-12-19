#!/bin/zsh
cd "$(dirname "$0")" || exit 1
if ! command -v node >/dev/null 2>&1; then
  print 'Node.js 20 ou plus récent est nécessaire pour ce lanceur.'
  print 'Vous pouvez aussi ouvrir dist/Proteodie_Studio.html dans votre navigateur.'
  read -r '?Appuyez sur Entrée pour fermer.'
  exit 1
fi
export PROTEODIE_PORT=4178
if curl --silent --max-time 2 http://127.0.0.1:4178/ | grep -q 'Protéodie'; then
  open 'http://127.0.0.1:4178/'
  exit 0
fi
print 'Protéodie va démarrer. Gardez cette fenêtre ouverte ; Ctrl+C arrête le serveur local.'
(sleep 1; open 'http://127.0.0.1:4178/') &
node server.mjs
