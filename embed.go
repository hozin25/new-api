package main

import (
	"embed"
	"fmt"
)

//go:embed web/default/dist
var buildFS embed.FS

//go:embed web/default/dist/index.html
var indexPage []byte

//go:embed web/classic/dist
var classicBuildFS embed.FS

//go:embed web/classic/dist/index.html
var classicIndexPage []byte

func init() {
	fmt.Printf("EMBED INIT: indexPage len=%d, classicIndexPage len=%d\n", len(indexPage), len(classicIndexPage))
}
