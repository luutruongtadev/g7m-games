# Redis riêng cho Trải Chiếu, thay Upstash: Redis + cổng REST + HTTPS trong một container.
# Cách cài: xem README, mục "Tự dựng Redis trên VPS".
FROM hiett/serverless-redis-http:latest AS srh
# Cổng REST viết bằng Erlang, cần mấy thư viện này. Gom riêng để chép sang.
# Bản ARM không dùng (và không có) libstdc++, libgcc_s, nên có cái nào chép cái đó.
RUN mkdir /thu-vien && cp -L /usr/lib/libncursesw.so.6 /thu-vien/ && \
  for f in libstdc++.so.6 libgcc_s.so.1; do if [ -e /usr/lib/$f ]; then cp -L /usr/lib/$f /thu-vien/; fi; done

FROM caddy:2-alpine AS caddy

FROM redis:7-alpine
COPY --from=srh /thu-vien/ /usr/lib/
COPY --from=srh /app /app
COPY --from=caddy /usr/bin/caddy /usr/bin/caddy
COPY --chmod=755 <<'SH' /chay.sh
#!/bin/sh
set -eu
: "${TEN_MIEN:?Thiếu tên miền, thêm -e TEN_MIEN=redis.example.com}"
umask 077
mkdir -p /data/redis
# Không đưa token thì tự tạo một lần rồi giữ trong /data.
if [ -z "${SRH_TOKEN:-}" ]; then
  [ -s /data/token ] || head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n' > /data/token
  SRH_TOKEN=$(cat /data/token)
fi

redis-server --bind 127.0.0.1 --dir /data/redis --appendonly yes &
redis=$!
SRH_MODE=env SRH_PORT=8080 SRH_TOKEN=$SRH_TOKEN SRH_CONNECTION_STRING=redis://127.0.0.1:6379 /app/_build/prod/rel/prod/bin/prod start &
srh=$!
XDG_DATA_HOME=/data XDG_CONFIG_HOME=/data caddy reverse-proxy --from "$TEN_MIEN" --to 127.0.0.1:8080 &
caddy=$!

# Một trong ba cái chết, hoặc có lệnh dừng, thì tắt hết. Docker sẽ bật lại cả container nếu cần.
tat() { kill "$caddy" "$srh" "$redis" 2>/dev/null || true; }
ma=1
trap 'ma=0; tat' TERM INT
# Tiến trình nền của Erlang cũng làm wait -n trả về, nên phải xem lại đúng ba cái này.
while kill -0 "$redis" && kill -0 "$srh" && kill -0 "$caddy"; do wait -n || true; done 2>/dev/null
tat
# Erlang đang khởi động dở có thể bỏ qua lệnh dừng, nên quá 5 giây thì ép. Redis thì để nó ghi xong dữ liệu.
{ sleep 5; kill -9 "$caddy" "$srh" 2>/dev/null; } &
wait "$redis" "$srh" "$caddy" || true
exit "$ma"
SH
ENV LANG=C.UTF-8
WORKDIR /app
VOLUME /data
EXPOSE 80 443
ENTRYPOINT ["/chay.sh"]
CMD []
