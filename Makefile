.PHONY: node test check serve words guard guard-sorted guard-sorted-first puzzles

node:
	tools/install-node.sh

test:
	.bin/node --test 'tests/*.test.mjs'
	go -C tools/sitecheck test -count=1 ./...

check:
	go -C tools/sitecheck run . -site ../../site

serve:
	python3 tools/serve.py

words:
	.bin/node tools/wordlists/build.mjs

guard:
	.bin/node tools/answers-guard.mjs "$(OLD)" site/five-letters/words/answers.js "$(OLD_DAY)"

guard-sorted:
	.bin/node tools/answers-guard.mjs --sorted "$(OLD_PUZZLES)" site/sorted/puzzles.js

guard-sorted-first:
	.bin/node tools/answers-guard.mjs --sorted-first site/sorted/puzzles.js

puzzles:
	.bin/node tools/puzzles/review.mjs $(FROM) $(TO)
