package main

import (
	"fmt"
	"io/fs"
	"os"
	"path"
	"path/filepath"
	"regexp"
	"slices"
	"strings"

	"golang.org/x/net/html"
)

// wantCSP is the exact Content-Security-Policy that _headers must set for /*.
const wantCSP = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; media-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"

// otherRequiredHeaders must also be set for /*.
var otherRequiredHeaders = []string{"Strict-Transport-Security", "X-Content-Type-Options", "Referrer-Policy", "Permissions-Policy"}

type checker struct {
	dir      string
	files    map[string]bool // every file in the site, slash-separated
	problems []string
}

// Check returns one message per problem in the site at dir, each starting
// with the file's path.
func Check(dir string) ([]string, error) {
	c := &checker{dir: dir, files: map[string]bool{}}
	var names []string
	err := filepath.WalkDir(dir, func(p string, d fs.DirEntry, err error) error {
		if err != nil || d.IsDir() {
			return err
		}
		rel, err := filepath.Rel(dir, p)
		if err != nil {
			return err
		}
		names = append(names, filepath.ToSlash(rel))
		return nil
	})
	if err != nil {
		return nil, err
	}
	slices.Sort(names)
	for _, n := range names {
		c.files[n] = true
	}
	for _, n := range []string{"index.html", "404.html", "_headers"} {
		if !c.files[n] {
			c.report(n, "missing")
		}
	}
	for _, name := range names {
		var err error
		switch {
		case path.Ext(name) == ".html":
			err = c.checkHTML(name)
		case path.Ext(name) == ".css":
			err = c.checkCSS(name)
		case path.Ext(name) == ".js" || path.Ext(name) == ".mjs":
			err = c.checkJS(name)
		case name == "_headers":
			err = c.checkHeaders(name)
		}
		if err != nil {
			return nil, err
		}
	}
	return c.problems, nil
}

func (c *checker) report(name, format string, args ...any) {
	c.problems = append(c.problems, name+": "+fmt.Sprintf(format, args...))
}

func (c *checker) read(name string) (string, error) {
	b, err := os.ReadFile(filepath.Join(c.dir, filepath.FromSlash(name)))
	return string(b), err
}

// remote reports whether ref points away from this site.
func remote(ref string) bool {
	if strings.HasPrefix(ref, "//") {
		return true
	}
	scheme, _, ok := strings.Cut(ref, ":")
	return ok && !strings.ContainsAny(scheme, "/?#") && scheme != ""
}

// resolve turns a local reference made from file `from` into a site path,
// or "" if it can be ignored (an in-page anchor or an empty value).
func resolve(from, ref string) string {
	ref, _, _ = strings.Cut(ref, "#")
	ref, _, _ = strings.Cut(ref, "?")
	if ref == "" {
		return ""
	}
	var p string
	if strings.HasPrefix(ref, "/") {
		p = path.Clean(ref)
	} else {
		p = path.Join("/", path.Dir(from), ref)
	}
	if strings.HasSuffix(ref, "/") || p == "/" {
		p = path.Join(p, "index.html")
	}
	return strings.TrimPrefix(p, "/")
}

// local checks that ref (from file `from`) exists, reporting it if not.
func (c *checker) local(from, ref string) {
	p := resolve(from, ref)
	if p == "" || c.files[p] || c.files[path.Join(p, "index.html")] {
		return
	}
	c.report(from, "%q is missing", ref)
}

// resource checks a reference that loads something into the page: it must be
// from this site and must exist.
func (c *checker) resource(from, ref string) {
	if remote(ref) {
		c.report(from, "%q loads from another site", ref)
		return
	}
	c.local(from, ref)
}

func attr(n *html.Node, key string) (string, bool) {
	for _, a := range n.Attr {
		if a.Key == key {
			return a.Val, true
		}
	}
	return "", false
}

func (c *checker) checkHTML(name string) error {
	src, err := c.read(name)
	if err != nil {
		return err
	}
	doc, err := html.Parse(strings.NewReader(src))
	if err != nil {
		return fmt.Errorf("%s: %w", name, err)
	}
	for n := range doc.Descendants() {
		if n.Type != html.ElementNode {
			continue
		}
		for _, a := range n.Attr {
			switch {
			case a.Key == "style":
				c.report(name, "<%s> has a style attribute; the CSP blocks it", n.Data)
			case strings.HasPrefix(a.Key, "on"):
				c.report(name, "<%s> has an %s attribute; the CSP blocks it", n.Data, a.Key)
			case strings.HasPrefix(strings.ToLower(strings.TrimSpace(a.Val)), "javascript:"):
				c.report(name, "<%s %s> uses a javascript: URL", n.Data, a.Key)
			}
		}
		switch n.Data {
		case "style":
			c.report(name, "<style> element; the CSP blocks it, so use a stylesheet")
		case "script":
			if src, ok := attr(n, "src"); ok {
				c.resource(name, src)
			} else if n.FirstChild != nil && strings.TrimSpace(n.FirstChild.Data) != "" {
				c.report(name, "inline script; the CSP blocks it, so use a file")
			}
		case "link":
			if href, ok := attr(n, "href"); ok {
				c.resource(name, href)
			}
		case "img", "source", "audio", "video", "track", "iframe", "embed", "object":
			for _, key := range []string{"src", "data"} {
				if v, ok := attr(n, key); ok {
					c.resource(name, v)
				}
			}
		case "a":
			if href, ok := attr(n, "href"); ok && !remote(href) {
				c.local(name, href)
			}
		}
	}
	return nil
}

var (
	cssURL    = regexp.MustCompile(`url\(\s*['"]?([^'")\s]+)`)
	cssImport = regexp.MustCompile(`@import\s+['"]([^'"]+)['"]`)
)

func (c *checker) checkCSS(name string) error {
	src, err := c.read(name)
	if err != nil {
		return err
	}
	for _, re := range []*regexp.Regexp{cssURL, cssImport} {
		for _, m := range re.FindAllStringSubmatch(src, -1) {
			if !strings.HasPrefix(m[1], "data:") {
				c.resource(name, m[1])
			}
		}
	}
	return nil
}

var (
	jsImport = regexp.MustCompile(`(?m)(?:^|[;\s])(?:import|export)\b[^'"();]*?\bfrom\s*['"]([^'"]+)['"]|(?:^|[;\s])import\s*['"]([^'"]+)['"]|\bimport\s*\(\s*['"]([^'"]+)['"]`)
	jsFetch  = regexp.MustCompile(`\bfetch\(\s*['"` + "`" + `]([^'"` + "`" + `]+)`)
)

func (c *checker) checkJS(name string) error {
	src, err := c.read(name)
	if err != nil {
		return err
	}
	for _, m := range jsImport.FindAllStringSubmatch(src, -1) {
		spec := m[1] + m[2] + m[3]
		switch {
		case remote(spec):
			c.report(name, "imports %q from another site", spec)
		case !strings.HasPrefix(spec, "./") && !strings.HasPrefix(spec, "../") && !strings.HasPrefix(spec, "/"):
			c.report(name, "bare import %q; browsers need a path to a file on this site", spec)
		default:
			c.local(name, spec)
		}
	}
	for _, m := range jsFetch.FindAllStringSubmatch(src, -1) {
		if remote(m[1]) {
			c.report(name, "fetches %q from another site", m[1])
		}
	}
	return nil
}

func (c *checker) checkHeaders(name string) error {
	src, err := c.read(name)
	if err != nil {
		return err
	}
	headers := map[string]string{}
	active := false
	for _, line := range strings.Split(src, "\n") {
		if strings.TrimSpace(line) == "" || strings.HasPrefix(strings.TrimSpace(line), "#") {
			continue
		}
		if line[0] != ' ' && line[0] != '\t' {
			active = strings.TrimSpace(line) == "/*"
			continue
		}
		if k, v, ok := strings.Cut(strings.TrimSpace(line), ":"); ok && active {
			headers[strings.TrimSpace(k)] = strings.TrimSpace(v)
		}
	}
	if got := headers["Content-Security-Policy"]; got != wantCSP {
		c.report(name, "Content-Security-Policy for /* is %q, want %q", got, wantCSP)
	}
	for _, h := range otherRequiredHeaders {
		if headers[h] == "" {
			c.report(name, "%s is not set for /*", h)
		}
	}
	return nil
}
