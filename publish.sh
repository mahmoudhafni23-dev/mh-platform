#!/bin/bash
# Publish MH static site to GitHub Pages for mahmoudhafni23-dev.
# Usage: publish.sh TOKEN_FILE  (token is never printed or logged)
set -e
TOKEN_FILE="$1"
USER=mahmoudhafni23-dev
REPO=mh-platform
API="https://api.github.com"
auth() { curl -sf -H "Authorization: token $(cat "$TOKEN_FILE")" -H 'Accept: application/vnd.github+json' "$@"; }

echo "== whoami =="
auth "$API/user" | python3 -c 'import json,sys; print(json.load(sys.stdin)["login"])'

echo "== create repo (ignore if exists) =="
auth -X POST "$API/user/repos" -H 'Content-Type: application/json' \
  -d "{\"name\":\"$REPO\",\"private\":false,\"description\":\"MH concrete mix design platform (static)\"}" \
  | python3 -c 'import json,sys; d=json.load(sys.stdin); print(d.get("full_name") or d)' \
  || echo "repo may already exist; continuing"

echo "== git push =="
cd /tmp/mh-publish
rm -rf .git
git init -q -b main
git add -A
git -c user.name='Mahmoud Hefni' -c user.email='alhajj.hefni23@gmail.com' commit -qm 'MH platform static site'
cat > /tmp/mh-publish/askpass.sh <<EOF2
#!/bin/bash
case "\$1" in
  *Username*) echo "$USER" ;;
  *) cat "$TOKEN_FILE" ;;
esac
EOF2
chmod 700 /tmp/mh-publish/askpass.sh
GIT_ASKPASS=/tmp/mh-publish/askpass.sh GIT_TERMINAL_PROMPT=0 \
  git push -q "https://github.com/$USER/$REPO.git" main 2>&1 | sed 's/ghp_[A-Za-z0-9]*/[redacted]/g; s/github_pat_[A-Za-z0-9_]*/[redacted]/g'

echo "== enable pages =="
auth -X POST "$API/repos/$USER/$REPO/pages" -H 'Content-Type: application/json' \
  -d '{"source":{"branch":"main","path":"/"}}' | python3 -c 'import json,sys; d=json.load(sys.stdin); print(d.get("html_url") or d)' \
  || auth -X PUT "$API/repos/$USER/$REPO/pages" -H 'Content-Type: application/json' \
     -d '{"source":{"branch":"main","path":"/"}}' | python3 -c 'import json,sys; d=json.load(sys.stdin); print(d.get("html_url") or d)'

echo "== pages status =="
for i in 1 2 3 4 5 6 7 8 9 10; do
  S=$(auth "$API/repos/$USER/$REPO/pages" | python3 -c 'import json,sys; print(json.load(sys.stdin).get("status",""))')
  echo "status: $S"
  [ "$S" = "built" ] && break
  sleep 15
done

echo "== verify live url =="
curl -s -o /dev/null -w '%{http_code}\n' "https://$USER.github.io/$REPO/"
echo "done"
