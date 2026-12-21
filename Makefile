.PHONY: node test serve

node:
	tools/install-node.sh

test:
	.bin/node --test 'tests/*.test.mjs'

serve:
	python3 tools/serve.py
