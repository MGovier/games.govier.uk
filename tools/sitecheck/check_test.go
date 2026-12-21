package main

import (
	"os"
	"path/filepath"
	"strings"
	"testing"
)

const otherHeaders = `  Strict-Transport-Security: max-age=31536000
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
`

const goodHeaders = "/*\n  Content-Security-Policy: " + wantCSP + "\n" + otherHeaders

const goodPage = `<!DOCTYPE html><html><head>
<script src="/app.js"></script><link rel="stylesheet" href="style.css"><link rel="icon" href="/favicon.svg">
</head><body><a href="https://govier.uk">govier.uk</a><a href="/sub/">sub</a><img src="/img.png" alt=""></body></html>`

// site writes a minimal clean site to a temporary directory, with the given
// files added or replaced.
func site(t *testing.T, files map[string]string) string {
	t.Helper()
	dir := t.TempDir()
	all := map[string]string{
		"_headers":       goodHeaders,
		"index.html":     goodPage,
		"404.html":       `<!DOCTYPE html><title>Not found</title><a href="/">home</a>`,
		"sub/index.html": `<!DOCTYPE html><title>x</title><a href="../">up</a>`,
		"app.js":         "import { x } from './lib.js';\nimport('/lib.js');\nfetch('/data.json');\n",
		"lib.js":         "export const x = 1;\n",
		"style.css":      `@font-face { src: url("fonts/a.woff2"); } body { background: url(/img.png); }`,
		"fonts/a.woff2":  "",
		"favicon.svg":    "<svg/>",
		"img.png":        "",
	}
	for name, body := range files {
		all[name] = body
	}
	for name, body := range all {
		if body == "<delete>" {
			continue
		}
		p := filepath.Join(dir, filepath.FromSlash(name))
		if err := os.MkdirAll(filepath.Dir(p), 0o755); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(p, []byte(body), 0o644); err != nil {
			t.Fatal(err)
		}
	}
	return dir
}

func TestCleanSiteHasNoProblems(t *testing.T) {
	problems, err := Check(site(t, nil))
	if err != nil {
		t.Fatal(err)
	}
	if len(problems) != 0 {
		t.Fatalf("want no problems, got %q", problems)
	}
}

func TestEachProblemIsReportedOnce(t *testing.T) {
	page := func(body string) map[string]string {
		return map[string]string{"index.html": "<!DOCTYPE html><html><body>" + body + "</body></html>"}
	}
	cases := map[string]struct {
		files map[string]string
		want  string
	}{
		"inline script":         {page(`<script>alert(1)</script>`), "inline script"},
		"style element":         {page(`<style>p{}</style>`), "<style>"},
		"style attribute":       {page(`<p style="color:red">x</p>`), "style attribute"},
		"event handler":         {page(`<p onclick="x()">x</p>`), "onclick"},
		"javascript url":        {page(`<a href="javascript:alert(1)">x</a>`), "javascript:"},
		"remote script":         {page(`<script src="https://cdn.example/x.js"></script>`), "another site"},
		"protocol-relative":     {page(`<link rel="stylesheet" href="//x.com/a.css">`), "another site"},
		"remote image":          {page(`<img src="http://x/y.png" alt="">`), "another site"},
		"missing local file":    {page(`<script src="/nope.js"></script>`), "missing"},
		"missing page link":     {page(`<a href="/nowhere/">x</a>`), "missing"},
		"remote css url":        {map[string]string{"style.css": `body { background: url(https://x/y.png); }`}, "another site"},
		"remote css import":     {map[string]string{"style.css": `@import "https://x/y.css";`}, "another site"},
		"remote js import":      {map[string]string{"lib.js": "import a from 'https://x/a.js';\n"}, "another site"},
		"bare js import":        {map[string]string{"lib.js": "import a from 'lodash';\n"}, "bare"},
		"remote dynamic import": {map[string]string{"lib.js": "import('https://x/a.js');\n"}, "another site"},
		"remote fetch":          {map[string]string{"lib.js": "fetch('https://x/data');\n"}, "another site"},
		"missing js module":     {map[string]string{"lib.js": "import { y } from './gone.js';\n"}, "missing"},
		"no headers":            {map[string]string{"_headers": "<delete>"}, "_headers: missing"},
		"wrong csp":             {map[string]string{"_headers": "/*\n  Content-Security-Policy: default-src *\n" + otherHeaders}, "Content-Security-Policy"},
		"missing nosniff":       {map[string]string{"_headers": strings.Replace(goodHeaders, "  X-Content-Type-Options: nosniff\n", "", 1)}, "X-Content-Type-Options"},
		"no 404 page":           {map[string]string{"404.html": "<delete>"}, "404.html: missing"},
	}
	for name, tc := range cases {
		t.Run(name, func(t *testing.T) {
			problems, err := Check(site(t, tc.files))
			if err != nil {
				t.Fatal(err)
			}
			if len(problems) != 1 || !strings.Contains(problems[0], tc.want) {
				t.Fatalf("want one problem mentioning %q, got %q", tc.want, problems)
			}
		})
	}
}
