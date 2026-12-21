// Command sitecheck fails if the site breaks our security or publishing
// rules: nothing inline, nothing from other sites, no broken local links,
// and the right security headers. Run it with `make check`.
package main

import (
	"flag"
	"fmt"
	"os"
)

func main() {
	dir := flag.String("site", "site", "directory containing the site")
	flag.Parse()
	problems, err := Check(*dir)
	if err != nil {
		fmt.Fprintln(os.Stderr, "sitecheck:", err)
		os.Exit(1)
	}
	for _, p := range problems {
		fmt.Fprintln(os.Stderr, p)
	}
	if len(problems) > 0 {
		os.Exit(1)
	}
}
