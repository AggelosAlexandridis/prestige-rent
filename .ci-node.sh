#!/bin/bash
set -e

export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

nvm install --lts --no-progress --latest-npm
nvm use --lts

corepack enable

echo "Node: $(node -v)"
