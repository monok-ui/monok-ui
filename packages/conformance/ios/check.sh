#!/bin/bash
# Runs the acceptance test against the installed app. Several simulators share the work.
# Usage: ios/check.sh <work folder> <simulator id>[,<simulator id>...] [testSelect testDialog ...]
set -uo pipefail
work=$(cd "$1" && pwd)
IFS=, read -ra devices <<<"$2"
shift 2
tests=("$@")
if [ $# -eq 0 ]; then
  while read -r name; do tests+=("$name"); done < <(sed -nE 's/.*func (test[A-Za-z]+)\(.*/\1/p' "$work/test/Acceptance.swift")
fi
plan=$(ls "$work"/testbuild/Build/Products/*.xctestrun)
rm -rf "$work/results" && mkdir -p "$work/results"

for i in "${!devices[@]}"; do
  only=()
  for ((n = i; n < ${#tests[@]}; n += ${#devices[@]})); do only+=("-only-testing:Acceptance/Acceptance/${tests[n]}"); done
  [ ${#only[@]} -gt 0 ] || continue
  xcodebuild test-without-building -xctestrun "$plan" -destination "id=${devices[i]}" \
    -derivedDataPath "$work/results/$i" "${only[@]}" >"$work/results/$i.log" 2>&1 &
done
wait
grep -hE "Test Case .*(passed|failed)|error:" "$work"/results/*.log
# Counts what passed, so a test that never ran is a failure too.
passed=$(grep -hcE "Test Case .* passed" "$work"/results/*.log | awk '{ total += $1 } END { print total }')
echo "$passed of ${#tests[@]} passed"
[ "$passed" -eq "${#tests[@]}" ]
