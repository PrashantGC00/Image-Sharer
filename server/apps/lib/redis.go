package lib

import (
	"context"
	"log"
	"time"

	"github.com/redis/go-redis/v9"
)

var Redis *redis.Client

func ConnectRedis() {
	Redis = redis.NewClient(&redis.Options{
		Addr: App.REDIS_URL,
	})

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	if err := Redis.Ping(ctx).Err(); err != nil {
		log.Fatalf("failed to connect to redis %s", err)
	}

	if err := Redis.ConfigSet(ctx, "notify-keyspace-events", "Ex").Err(); err != nil {
		log.Fatalf("failed to enable redis keyspace notifications: %v", err)
	}

	log.Println("Connected to Redis")
}
