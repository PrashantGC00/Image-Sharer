package lib

import (
	"log"
	"os"
	"strconv"
)

type Config struct {
	PORT      string
	REDIS_URL string
	TTL       int
}

var App Config

func Load() {
	ttl, err := strconv.Atoi(getEnv("TTL"))
	if err != nil {
		panic("invalid TTL value: " + err.Error())
	}

	App = Config{
		PORT:      getEnv("PORT"),
		REDIS_URL: getEnv("REDIS_URL"),
		TTL:       ttl,
	}
}

func getEnv(key string) string {
	value := os.Getenv(key)
	if value == "" {
		log.Fatalf("Missing Environment Variable %s", key)
	}

	return value
}
