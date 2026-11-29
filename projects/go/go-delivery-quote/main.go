package main

import (
	"encoding/json"
	"log"
	"net/http"
	"strconv"
	"time"
)

type tariff struct {
	base, perHalfKilo, days int
}

var tariffs = map[string]tariff{
	"city":   {250, 45, 1},
	"region": {420, 65, 3},
	"remote": {690, 95, 6},
}

func quote(w http.ResponseWriter, r *http.Request) {
	query := r.URL.Query()
	zone := query.Get("zone")
	rate, ok := tariffs[zone]
	grams, err := strconv.Atoi(query.Get("grams"))
	if !ok || err != nil || grams < 1 || grams > 30000 {
		http.Error(w, "use zone=city|region|remote and integer grams=1..30000", http.StatusBadRequest)
		return
	}
	weightFee := ((grams + 499) / 500) * rate.perHalfKilo
	response := struct {
		Zone      string `json:"zone"`
		Base      int    `json:"base_rub"`
		WeightFee int    `json:"weight_rub"`
		Total     int    `json:"total_rub"`
		Days      int    `json:"estimated_days"`
	}{zone, rate.base, weightFee, rate.base + weightFee, rate.days}
	w.Header().Set("Content-Type", "application/json")
	_ = json.NewEncoder(w).Encode(response)
}

func main() {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "https://mainstarkov.github.io")
		_, _ = w.Write([]byte("ok"))
	})
	mux.HandleFunc("GET /quote", quote)
	server := http.Server{Addr: "127.0.0.1:8091", Handler: mux, ReadHeaderTimeout: 5 * time.Second, WriteTimeout: 10 * time.Second}
	log.Printf("Delivery Quote: http://%s", server.Addr)
	log.Fatal(server.ListenAndServe())
}
