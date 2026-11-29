package main

import (
	"net/url"
	"strings"
)

type request struct {
	Links string `json:"links"`
}
type result struct {
	Input   string `json:"input"`
	Output  string `json:"output"`
	Removed int    `json:"removed"`
	Status  string `json:"status"`
}

var trackers = map[string]bool{"fbclid": true, "gclid": true, "dclid": true, "msclkid": true, "yclid": true, "gbraid": true, "wbraid": true, "mc_cid": true, "mc_eid": true, "igshid": true}
var signature = map[string]bool{"sig": true, "signature": true, "token": true, "x-amz-signature": true, "x-goog-signature": true}

func cleanLine(line string) result {
	out := result{Input: line, Output: line, Status: "unchanged"}
	parsed, err := url.Parse(line)
	if err != nil || (parsed.Scheme != "http" && parsed.Scheme != "https") || parsed.Hostname() == "" || parsed.User != nil || strings.ContainsAny(line, " \t\\") {
		out.Status = "invalid"
		return out
	}
	raw, fragment, hasFragment := strings.Cut(line, "#")
	base, query, _ := strings.Cut(raw, "?")
	kept := make([]string, 0)
	for _, pair := range strings.Split(query, "&") {
		key, _, _ := strings.Cut(pair, "=")
		decoded, err := url.QueryUnescape(key)
		decoded = strings.ToLower(decoded)
		if err == nil && signature[decoded] {
			out.Status = "protected"
			out.Removed = 0
			return out
		}
		if err == nil && (trackers[decoded] || strings.HasPrefix(decoded, "utm_")) {
			out.Removed++
		} else {
			kept = append(kept, pair)
		}
	}
	if out.Removed == 0 {
		return out
	}
	out.Output = base
	if remainder := strings.Join(kept, "&"); remainder != "" {
		out.Output += "?" + remainder
	}
	if hasFragment {
		out.Output += "#" + fragment
	}
	out.Status = "cleaned"
	return out
}

func clean(input request) []result {
	out := make([]result, 0)
	for _, line := range strings.Split(input.Links, "\n") {
		if value := strings.TrimSpace(line); value != "" {
			out = append(out, cleanLine(value))
		}
	}
	return out
}
