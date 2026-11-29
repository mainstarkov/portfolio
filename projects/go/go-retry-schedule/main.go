package main

import (
	"encoding/json"
	"log"
	"net/http"
	"strconv"
	"time"
)

type retry struct {
	Number int `json:"retry"`
	Delay  int `json:"delay_seconds"`
	At     int `json:"at_seconds"`
}

func schedule(w http.ResponseWriter, r *http.Request) {
	query := r.URL.Query()
	count, countErr := strconv.Atoi(query.Get("retries"))
	initial, initialErr := strconv.Atoi(query.Get("initial"))
	capSeconds, capErr := strconv.Atoi(query.Get("cap"))
	if countErr != nil || initialErr != nil || capErr != nil ||
		count < 1 || count > 12 || initial < 1 || capSeconds < initial || capSeconds > 86400 {
		http.Error(w, "use integer retries=1..12 and 1 <= initial <= cap <= 86400", http.StatusBadRequest)
		return
	}

	result := make([]retry, 0, count)
	for index, elapsed, delay := 1, 0, initial; index <= count; index++ {
		elapsed += delay
		result = append(result, retry{index, delay, elapsed})
		delay = min(delay*2, capSeconds)
	}
	w.Header().Set("Content-Type", "application/json")
	_ = json.NewEncoder(w).Encode(result)
}

func main() {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "https://mainstarkov.github.io")
		_, _ = w.Write([]byte("ok"))
	})
	mux.HandleFunc("GET /schedule", schedule)
	server := http.Server{Addr: "127.0.0.1:8092", Handler: mux, ReadHeaderTimeout: 5 * time.Second, WriteTimeout: 10 * time.Second}
	log.Printf("Retry Schedule: http://%s", server.Addr)
	log.Fatal(server.ListenAndServe())
}
