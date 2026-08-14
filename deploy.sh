docker buildx build --platform linux/arm64 --load -t verekia/iframe .
docker save verekia/iframe | gzip > /tmp/iframe.tar.gz
scp /tmp/iframe.tar.gz midgar:/tmp/
ssh midgar docker load --input /tmp/iframe.tar.gz
ssh midgar docker compose up -d iframe
