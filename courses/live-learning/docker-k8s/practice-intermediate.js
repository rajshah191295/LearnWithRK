/* Docker & Kubernetes track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lesson data in intermediate.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'multi-stage': {
    quiz: [
      { q: 'In a Dockerfile with two FROM stages, which stage becomes the image you push?', o: ['The first stage, because it does the build', 'Both stages, merged into one image', 'The last stage (unless you pick another with --target)', 'Whichever stage is largest'], a: 2,
        why: 'Only the final stage (or the --target stage) is tagged as the image. Earlier stages exist only to produce files that you COPY --from into it.' },
      { q: 'KumoCart’s build stage is 1,562 MB and the runtime stage is 327 MB. Roughly how much smaller is the shipped image?', o: ['79%', '21%', '48%', '1,235%'], a: 0,
        why: '1 − 327 / 1,562 ≈ 0.79, so the shipped image is about 79% smaller. 21% is the size that is left, not the saving.' },
      { q: 'What does COPY --from=build /src/dist ./dist do?', o: ['Downloads dist from a registry called build', 'Copies the dist folder out of the stage named build into the current stage', 'Copies dist from the host machine’s build folder', 'Links the two stages so they share one filesystem'], a: 1,
        why: '--from names an earlier stage (or another image). The copy happens at build time; afterwards the stages share nothing.' },
      { q: 'Why add USER node to the runtime stage?', o: ['It makes the image smaller', 'npm refuses to run as root', 'It is required for COPY --from to work', 'So the app does not run as root inside the container'], a: 3,
        why: 'Base images often default to root. Running as an unprivileged user limits the damage if the app is compromised. It adds no files.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> KumoCart’s Go service <b>stock</b> builds with <b>golang:1.23</b> (about 850 MB) and is shipped in that same image. Rewrite its Dockerfile as a multi-stage build that ships one static binary on a minimal base and runs as a non-root user.',
      hint: 'Build with CGO_ENABLED=0 so the binary needs no C library, then COPY --from the build stage into a tiny base such as a distroless static image.',
      solution: '# syntax=docker/dockerfile:1\nFROM golang:1.23 AS build\nWORKDIR /src\nCOPY go.mod go.sum ./\nRUN go mod download\nCOPY . .\nRUN CGO_ENABLED=0 go build -o /out/stock ./cmd/stock\n\nFROM gcr.io/distroless/static-debian12:nonroot\nCOPY --from=build /out/stock /stock\nUSER nonroot\nENTRYPOINT ["/stock"]',
      lang: 'dockerfile'
    }
  },
  'image-size-cache': {
    quiz: [
      { q: 'In the bad-order Dockerfile, a developer edits orders/app.py. Why does pip install run again?', o: ['pip install never uses the cache', 'COPY . . copied a changed file, so its layer missed, and every layer after it rebuilds', 'BuildKit clears the cache after each build', 'requirements.txt is re-read on every build'], a: 1,
        why: 'The cache key of COPY includes the checksums of the copied files. One changed file means a miss, and a miss cascades to all later layers, including pip install.' },
      { q: 'With the good order, how long does a rebuild after a code-only edit take in the lesson?', o: ['65.1 s', '64 s', '0 s', '1.0 s'], a: 3,
        why: 'Only the final COPY . . reruns (1.0 s). The requirements and pip layers come from the cache.' },
      { q: 'Which change makes the image itself smaller (397 MB → 257 MB in the lesson)?', o: ['pip install --no-cache-dir', 'Adding .git to .dockerignore', 'Moving COPY . . to the end', 'Using WORKDIR /app'], a: 0,
        why: 'The pip download cache (140 MB) is no longer written into the layer. .dockerignore shrinks the build context, and the layer order speeds rebuilds, but neither removes the pip cache.' },
      { q: 'A Dockerfile has RUN download-big-file.sh, then later RUN rm big-file. What happens to the image size?', o: ['It shrinks by the file’s size', 'It shrinks only if you use BuildKit', 'It does not shrink: the file is still in the earlier layer', 'The build fails because layers are read-only'], a: 2,
        why: 'Layers only add. Deleting in a later layer hides the file but the bytes are still in the image. Clean up in the same RUN, or use a multi-stage build.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> KumoCart’s web Dockerfile below reinstalls all npm packages on every code change and ships .git into the image. Reorder it for the cache and write a matching .dockerignore.<br><code>FROM node:22-slim / WORKDIR /app / COPY . . / RUN npm ci / CMD ["node", "server.js"]</code>',
      hint: 'Copy only package.json and package-lock.json before npm ci; copy everything else after. Ignore the folders you never want in the context.',
      solution: '# Dockerfile\nFROM node:22-slim\nWORKDIR /app\nCOPY package.json package-lock.json ./\nRUN npm ci --omit=dev\nCOPY . .\nUSER node\nCMD ["node", "server.js"]\n\n# .dockerignore\n.git\nnode_modules\n.env\ncoverage',
      lang: 'dockerfile'
    }
  },
  'compose': {
    quiz: [
      { q: 'The api has depends_on: db with no condition. What does Compose wait for before starting the api?', o: ['Until Postgres accepts connections', 'Only until the db container has started', 'Until the db healthcheck passes', 'Nothing: depends_on is ignored by docker compose up'], a: 1,
        why: 'Plain depends_on is start order only. To wait until Postgres is ready, add a healthcheck and condition: service_healthy, as in the lesson.' },
      { q: 'In the lesson, the api connects with DATABASE_URL …@db:5432/shop. Why does the host name db work?', o: ['Compose writes db into the laptop’s hosts file', 'Postgres always listens on a host called db', 'You must add db to /etc/hosts in the api image', 'Compose puts services on one network where each service name resolves through Docker’s DNS'], a: 3,
        why: 'Compose creates a project network and registers every service name in Docker’s DNS, so service names are host names inside the containers.' },
      { q: 'You run docker compose down. What happens to the pgdata volume?', o: ['It is kept, so the next up finds the data', 'It is deleted with the containers', 'It is backed up and then deleted', 'It is moved to a new anonymous volume'], a: 0,
        why: 'down removes containers and the default network. Named volumes stay unless you add -v.' },
      { q: 'ports: "8080:3000" on the web service means…', o: ['the container listens on 8080 and the host on 3000', 'only other containers can reach port 8080', 'host port 8080 forwards to port 3000 inside the container', 'web may use any port between 3000 and 8080'], a: 2,
        why: 'The format is HOST:CONTAINER. The browser on the laptop opens localhost:8080; the app inside listens on 3000.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add a background <b>worker</b> service to KumoCart’s compose.yaml. It is built from ./worker, needs Redis at cache:6379 and the database, must start only after the db is healthy, and must not publish any port.',
      hint: 'Copy the api service’s environment and depends_on pattern. No ports: key at all.',
      solution: '  worker:\n    build: ./worker\n    environment:\n      DATABASE_URL: postgres://kumo:${DB_PASSWORD}@db:5432/shop\n      REDIS_URL: redis://cache:6379\n    depends_on:\n      db: { condition: service_healthy }\n      cache: { condition: service_started }',
      lang: 'yaml'
    }
  },
  'container-networking': {
    quiz: [
      { q: 'Inside the web container, API_URL=http://localhost:8000 gets “connection refused”. Why?', o: ['Port 8000 was not published with -p', 'localhost inside a container is that container itself, and nothing listens on 8000 there', 'Docker blocks localhost traffic by default', 'The api must be on the default bridge'], a: 1,
        why: 'Each container has its own network namespace, so localhost loops back to web. Use the service or container name: http://api:8000. Publishing is only for traffic from the host.' },
      { q: 'Which address answers DNS queries for container names on a user-defined network?', o: ['127.0.0.11', '172.20.0.1', '8.8.8.8', '172.17.0.2'], a: 0,
        why: 'Docker’s embedded DNS server is reachable at 127.0.0.11 inside containers on user-defined networks. It answers container and service names and forwards the rest.' },
      { q: 'From the laptop, curl localhost:5432 is refused, but the api can reach db:5432. Why?', o: ['Postgres only accepts connections from Python clients', 'The db container crashed', 'Port 5432 is reserved by the host', 'db was never published with -p, so it is reachable only from inside shop-net'], a: 3,
        why: 'Containers on the same network talk directly on container ports. Only published ports are reachable from the host. That is a good default for databases.' },
      { q: 'A container started without --network cannot resolve db. What is the simplest fix?', o: ['Add db’s IP to the container’s /etc/hosts', 'Publish db’s port with -p 5432:5432', 'Connect it to the same user-defined network: docker network connect shop-net old', 'Restart the Docker daemon'], a: 2,
        why: 'Name lookup between containers works on user-defined networks. Joining shop-net gives it DNS and a route to db. Hard-coded IPs break on restart; publishing exposes the database.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Start KumoCart’s <b>api</b> and <b>db</b> so that the api can reach the database by name, the shop’s <b>web</b> is reachable from the laptop on port 8080, and the database is <b>not</b> reachable from the laptop. Write the docker commands.',
      hint: 'One user-defined network for all three; -p only on web.',
      solution: 'docker network create shop-net\ndocker run -d --name db --network shop-net \\\n  -e POSTGRES_PASSWORD=dev postgres:16\ndocker run -d --name api --network shop-net \\\n  -e DB_HOST=db kumocart/api:1.4\ndocker run -d --name web --network shop-net \\\n  -e API_URL=http://api:8000 -p 8080:3000 kumocart/web:2.1\ncurl http://localhost:8080',
      lang: 'shell'
    }
  }
});
