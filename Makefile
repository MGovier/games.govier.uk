.PHONY: node test serve words guard

node:
	tools/install-node.sh

test:
	.bin/node --test 'tests/*.test.mjs'

serve:
	python3 tools/serve.py

words:
	.bin/node tools/wordlists/build.mjs

guard:
	.bin/node tools/answers-guard.mjs "$(OLD)" site/five-letters/words/answers.js
