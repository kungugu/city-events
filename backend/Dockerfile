# ---------- builder ----------
FROM ubuntu:24.04 AS builder
ENV DEBIAN_FRONTEND=noninteractive

RUN apt-get update -o Acquire::Retries=5 -o Acquire::http::Timeout=60 && \
    apt-get install -y --no-install-recommends \
        git cmake g++ make pkg-config \
        libdrogon-dev libtrantor-dev \
        libjsoncpp-dev libsqlite3-dev libpq-dev \
        libssl-dev uuid-dev zlib1g-dev libbrotli-dev \
        libhiredis-dev libyaml-cpp-dev libc-ares-dev \
    && rm -rf /var/lib/apt/lists/*

# Удаляем поиск MySQL из конфига Drogon (проект использует PostgreSQL)
RUN sed -i '/find_dependency(MySQL)/d' /usr/lib/x86_64-linux-gnu/cmake/Drogon/DrogonConfig.cmake

WORKDIR /app
COPY . .
RUN mkdir -p build && cd build && cmake .. && make -j$(nproc)

# ---------- runtime ----------
FROM ubuntu:24.04
ENV DEBIAN_FRONTEND=noninteractive

RUN apt-get update -o Acquire::Retries=5 -o Acquire::http::Timeout=60 && \
    apt-get install -y --no-install-recommends \
        libdrogon-dev libtrantor-dev \
        libjsoncpp-dev libsqlite3-dev libpq-dev \
        libssl-dev uuid-dev zlib1g-dev libbrotli-dev \
        libhiredis-dev libyaml-cpp-dev libc-ares-dev \
        ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY --from=builder /app/build/backend /app/backend
COPY --from=builder /app/config.json   /app/config.json
COPY --from=builder /app/config.json   /config.json

EXPOSE 8080
CMD ["./backend"]