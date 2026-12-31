.PHONY: node test check serve words guard guard-sorted guard-sorted-first guard-one-line guard-one-line-first guard-crossword guard-crossword-first guard-squiggle guard-squiggle-first guard-ten-stories puzzles crosswords crossword-grids one-line squiggle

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
	.bin/node tools/answers-guard.mjs --sorted "$(OLD_SITE)/sorted" site/sorted

guard-sorted-first:
	.bin/node tools/answers-guard.mjs --sorted-first site/sorted

guard-one-line:
	.bin/node tools/answers-guard.mjs --one-line "$(OLD_SITE)/one-line" site/one-line

guard-one-line-first:
	.bin/node tools/answers-guard.mjs --one-line-first site/one-line

guard-crossword:
	.bin/node tools/answers-guard.mjs --crossword "$(OLD_SITE)/mini-crossword" site/mini-crossword

guard-crossword-first:
	.bin/node tools/answers-guard.mjs --crossword-first site/mini-crossword

guard-squiggle:
	.bin/node tools/answers-guard.mjs --squiggle "$(OLD_SITE)/squiggle" site/squiggle

guard-squiggle-first:
	.bin/node tools/answers-guard.mjs --squiggle-first site/squiggle

guard-ten-stories:
	.bin/node tools/quizzes/check.mjs "$(OLD_SITE)/ten-stories" site/ten-stories "$(CHANGES)"

puzzles:
	.bin/node tools/puzzles/review.mjs $(FROM) $(TO)

crosswords:
	.bin/node tools/puzzles/review-crosswords.mjs $(FROM) $(TO)

crossword-grids:
	.bin/node tools/crosswords/fill.mjs $(N) $(WORDS) $(if $(SECONDS),--seconds=$(SECONDS))

one-line:
	.bin/node tools/one-line/generate.mjs $(COUNT)

squiggle:
	.bin/node tools/squiggle/generate.mjs $(FROM)
