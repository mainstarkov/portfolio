package main

import (
	"bytes"
	"encoding/csv"
	"encoding/json"
	"errors"
	"io"
	"log"
	"net/http"
	"strings"
	"time"
)

func redact(text string, columns []string) (string, error) {
	reader := csv.NewReader(strings.NewReader(strings.TrimPrefix(text, "\ufeff")))
	header, err := reader.Read()
	if err != nil {
		return "", errors.New("CSV needs a header")
	}
	wanted := make(map[string]bool, len(columns))
	for _, name := range columns {
		wanted[name] = true
	}
	seen := make(map[string]bool, len(header))
	keep := make([]int, 0, len(header))
	for index, name := range header {
		if name == "" || seen[name] {
			return "", errors.New("CSV headers must be nonempty and unique")
		}
		seen[name] = true
		if !wanted[name] {
			keep = append(keep, index)
		}
	}
	for name := range wanted {
		if !seen[name] {
			return "", errors.New("unknown column: " + name)
		}
	}
	if len(keep) == 0 {
		return "", errors.New("keep at least one column")
	}

	var output bytes.Buffer
	writer := csv.NewWriter(&output)
	for record := header; ; {
		reduced := make([]string, len(keep))
		for i, index := range keep {
			reduced[i] = record[index]
		}
		if len(reduced) == 1 && reduced[0] == "" {
			writer.Flush()
			output.WriteString("\"\"\n")
		} else if err := writer.Write(reduced); err != nil {
			return "", err
		}
		record, err = reader.Read()
		if errors.Is(err, io.EOF) {
			break
		}
		if err != nil {
			return "", err
		}
	}
	writer.Flush()
	return output.String(), writer.Error()
}

func remove(w http.ResponseWriter, r *http.Request) {
	var input struct {
		CSV     string   `json:"csv"`
		Columns []string `json:"columns"`
	}
	decoder := json.NewDecoder(http.MaxBytesReader(w, r.Body, 128<<10))
	if decoder.Decode(&input) != nil || !errors.Is(decoder.Decode(new(any)), io.EOF) || len(input.Columns) == 0 {
		http.Error(w, "send one JSON object with csv and a nonempty columns array", http.StatusBadRequest)
		return
	}
	result, err := redact(input.CSV, input.Columns)
	if err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}
	w.Header().Set("Content-Type", "text/csv; charset=utf-8")
	_, _ = io.WriteString(w, result)
}

func main() {
	mux := http.NewServeMux()
	mux.HandleFunc("POST /redact", remove)
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "https://mainstarkov.github.io")
		_, _ = w.Write([]byte("ok"))
	})
	server := http.Server{Addr: "127.0.0.1:8094", Handler: mux, ReadHeaderTimeout: 5 * time.Second, ReadTimeout: 10 * time.Second, WriteTimeout: 10 * time.Second}
	log.Printf("CSV Redact: http://%s", server.Addr)
	log.Fatal(server.ListenAndServe())
}
