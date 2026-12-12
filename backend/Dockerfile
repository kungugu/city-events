FROM ubuntu:24.04
ENV DEBIAN_FRONTEND=noninteractive
RUN apt-get update && apt-get install -y \
    git cmake g++ libjsoncpp-dev uuid-dev zlib1g-dev libssl-dev libpq-dev
RUN git clone --depth 1 --recurse-submodules https://github.com/drogonframework/drogon /drogon \
 && cd /drogon && cmake -B build -DCMAKE_BUILD_TYPE=Release \
 && cmake --build build -j2 && cmake --install build
WORKDIR /app
COPY . .
RUN cmake -B build-docker -DCMAKE_BUILD_TYPE=Release && cmake --build build-docker -j2
EXPOSE 8080
WORKDIR /app/build-docker
CMD ["./backend"]