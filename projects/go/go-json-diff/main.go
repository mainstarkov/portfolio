package main

import (
	"encoding/json"
	"errors"
	"io"
	"log"
	"math"
	"net/http"
	"reflect"
	"sort"
	"strconv"
	"strings"
	"time"
)

type change struct {
	Path   string `json:"path"`
	Type   string `json:"type"`
	Before any    `json:"before"`
	After  any    `json:"after"`
}

func pointer(key string) string {
	return strings.NewReplacer("~", "~0", "/", "~1").Replace(key)
}

func diff(out *[]change, path string, before, after any) {
	if reflect.DeepEqual(before, after) {
		return
	}
	if a, ok := before.(map[string]any); ok {
		if b, ok := after.(map[string]any); ok {
			keys := make([]string, 0, len(a)+len(b))
			for key := range a {
				keys = append(keys, key)
			}
			for key := range b {
				if _, exists := a[key]; !exists {
					keys = append(keys, key)
				}
			}
			sort.Strings(keys)
			for _, key := range keys {
				previous, had := a[key]
				current, has := b[key]
				next := path + "/" + pointer(key)
				switch {
				case !had:
					*out = append(*out, change{next, "added", nil, current})
				case !has:
					*out = append(*out, change{next, "removed", previous, nil})
				default:
					diff(out, next, previous, current)
				}
			}
			return
		}
	}
	if a, ok := before.([]any); ok {
		if b, ok := after.([]any); ok {
			for i := 0; i < max(len(a), len(b)); i++ {
				next := path + "/" + strconv.Itoa(i)
				switch {
				case i >= len(a):
					*out = append(*out, change{next, "added", nil, b[i]})
				case i >= len(b):
					*out = append(*out, change{next, "removed", a[i], nil})
				default:
					diff(out, next, a[i], b[i])
				}
			}
			return
		}
	}
	*out = append(*out, change{path, "changed", before, after})
}

func supported(value any) bool {
	switch item := value.(type) {
	case float64:
		return !math.IsInf(item, 0) && (math.Trunc(item) != item || math.Abs(item) <= 9007199254740991)
	case map[string]any:
		for _, child := range item {
			if !supported(child) {
				return false
			}
		}
	case []any:
		for _, child := range item {
			if !supported(child) {
				return false
			}
		}
	}
	return true
}

func compare(w http.ResponseWriter, r *http.Request) {
	var input struct{ Before, After json.RawMessage }
	decoder := json.NewDecoder(http.MaxBytesReader(w, r.Body, 128<<10))
	if decoder.Decode(&input) != nil || !errors.Is(decoder.Decode(new(any)), io.EOF) || len(input.Before) == 0 || len(input.After) == 0 {
		http.Error(w, "send one JSON object with before and after", http.StatusBadRequest)
		return
	}
	var before, after any
	if json.Unmarshal(input.Before, &before) != nil || json.Unmarshal(input.After, &after) != nil || !supported(before) || !supported(after) {
		http.Error(w, "invalid JSON value or number outside supported range", http.StatusBadRequest)
		return
	}
	result := make([]change, 0)
	diff(&result, "", before, after)
	w.Header().Set("Content-Type", "application/json")
	_ = json.NewEncoder(w).Encode(result)
}

func main() {
	mux := http.NewServeMux()
	mux.HandleFunc("POST /diff", compare)
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "https://mainstarkov.github.io")
		_, _ = w.Write([]byte("ok"))
	})
	server := http.Server{Addr: "127.0.0.1:8093", Handler: mux, ReadHeaderTimeout: 5 * time.Second, ReadTimeout: 10 * time.Second, WriteTimeout: 10 * time.Second}
	log.Printf("JSON Diff: http://%s", server.Addr)
	log.Fatal(server.ListenAndServe())
}
