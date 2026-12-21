.PHONY: node test check serve words guard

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
