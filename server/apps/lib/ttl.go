package lib

import (
	"context"
	"fmt"
	"log"
	"os"
	"strings"
)

const ttlKeyPrefix = "ttl:"

func TTLlistenser(ctx context.Context, db int) {
	channel := fmt.Sprintf("__keyevent@%d__:expired", db)
	sub := Redis.PSubscribe(ctx, channel)

	go func() {
		defer sub.Close()
		ch := sub.Channel()
		for msg := range ch {
			log.Printf("expiry msg recieved for %s", msg)
			expired := msg.Payload
			if !strings.HasPrefix(expired, ttlKeyPrefix) {
				continue
			}
			id := strings.TrimPrefix(expired, ttlKeyPrefix)
			cleanupExpiredImage(ctx, id)
		}
	}()

	log.Printf("image expiry listener started on %s", channel)
}

func cleanupExpiredImage(ctx context.Context, id string) {
	path, err := Redis.HGet(ctx, "image_paths", id).Result()
	if err != nil {
		log.Printf("expiry cleanup: no path found for id %s: %v", id, err)
		return
	}

	if err := os.Remove(path); err != nil && !os.IsNotExist(err) {
		log.Printf("expiry cleanup: failed to remove file %s: %v", path, err)
		return
	}

	if err := Redis.HDel(ctx, "image_paths", id).Err(); err != nil {
		log.Printf("expiry cleanup: failed to remove hash entry for %s: %v", id, err)
		return
	}

	log.Printf("expiry cleanup: removed image %s (%s)", id, path)
}
