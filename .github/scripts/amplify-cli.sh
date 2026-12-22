#!/usr/bin/env bash
set -euo pipefail
cd "$RUNNER_TEMP"
curl --fail --silent --show-error --retry 3 \
  https://awscli.amazonaws.com/awscli-exe-linux-x86_64-2.44.2.zip -o cli.zip
echo '42d4fca8d3bbab5de734bab00318ddda03d61a7f7dac6dfda7b683b704c1001d  cli.zip' | sha256sum --check
unzip -q cli.zip
./aws/install --install-dir "$RUNNER_TEMP/aws-cli" --bin-dir "$RUNNER_TEMP/bin"
"$RUNNER_TEMP/bin/aws" --version
"$RUNNER_TEMP/bin/aws" amplifygen3 deploy --help > /dev/null
echo "$RUNNER_TEMP/bin" >> "$GITHUB_PATH"
