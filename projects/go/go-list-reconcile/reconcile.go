package main

import "strings"

type request struct {
	Before string `json:"before"`
	After  string `json:"after"`
}

type result struct {
	Missing []string `json:"missing"`
	Added   []string `json:"added"`
	Matched []string `json:"matched"`
}

func list(text string) ([]string, map[string]bool) {
	ordered := make([]string, 0)
	seen := map[string]bool{}
	for _, line := range strings.Split(text, "\n") {
		line = strings.TrimSpace(line)
		if line != "" && !seen[line] {
			seen[line] = true
			ordered = append(ordered, line)
		}
	}
	return ordered, seen
}

func reconcile(input request) result {
	before, old := list(input.Before)
	after, current := list(input.After)
	out := result{[]string{}, []string{}, []string{}}
	for _, item := range before {
		if current[item] {
			out.Matched = append(out.Matched, item)
		} else {
			out.Missing = append(out.Missing, item)
		}
	}
	for _, item := range after {
		if !old[item] {
			out.Added = append(out.Added, item)
		}
	}
	return out
}
