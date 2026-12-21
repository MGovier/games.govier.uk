.PHONY: node test check serve words guard guard-sorted guard-sorted-first guard-one-line guard-one-line-first guard-crossword guard-crossword-first puzzles crosswords crossword-grids one-line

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

guard-one-line:
	.bin/node tools/answers-guard.mjs --one-line "$(OLD_PUZZLES)" site/one-line/puzzles.js

guard-one-line-first:
	.bin/node tools/answers-guard.mjs --one-line-first site/one-line/puzzles.js

guard-crossword:
	.bin/node tools/answers-guard.mjs --crossword "$(OLD_PUZZLES)" site/mini-crossword/puzzles.js

guard-crossword-first:
	.bin/node tools/answers-guard.mjs --crossword-first site/mini-crossword/puzzles.js

puzzles:
	.bin/node tools/puzzles/review.mjs $(FROM) $(TO)

crosswords:
	.bin/node tools/puzzles/review-crosswords.mjs $(FROM) $(TO)

crossword-grids:
	.bin/node tools/crosswords/fill.mjs $(N) $(WORDS) $(if $(SECONDS),--seconds=$(SECONDS))

one-line:
	.bin/node tools/one-line/generate.mjs $(COUNT)
