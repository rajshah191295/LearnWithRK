/* Docker & Kubernetes track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lesson data in core.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'containers-vs-vms': {
    quiz: [
      { q: 'What does a container share with the other containers on the same host?', o: ['Its guest operating system', 'The host’s kernel', 'Its writable file system', 'Nothing at all: it is a tiny VM'], a: 1,
        why: 'Containers are isolated processes on one host kernel. There is no guest OS; each container has its own file system view and writable layer.' },
      { q: 'KumoCart runs 3 apps in VMs that each reserve 2 GB for a guest OS. How much RAM is used before any app does work?', o: ['2 GB', '3 GB', '0 GB', '6 GB'], a: 3,
        why: 'Three guest operating systems × 2 GB = 6 GB. Containers avoid this because they share the host kernel and reserve nothing in advance.' },
      { q: 'Which Linux feature limits how much memory a container may use?', o: ['cgroups', 'Namespaces', 'The hypervisor', 'The image layers'], a: 0,
        why: 'cgroups limit and account for CPU, memory and I/O. Namespaces control what a process can see, not how much it can use.' },
      { q: 'Your team must run untrusted code from customers. What is the safer choice?', o: ['Plain containers, because they start faster', 'Run the code directly on the host as root', 'Add a VM boundary (or a sandboxed runtime) around the containers', 'Use a smaller base image'], a: 2,
        why: 'All containers share one kernel, so a kernel exploit can cross between them. A VM gives each workload its own kernel: a stronger wall for untrusted code.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A colleague says “containers are just lightweight VMs”. Show them the difference in four commands: run a container, list its processes from inside, and compare the kernel version inside and on the host.',
      hint: 'docker run -d starts a long-running container; docker exec runs a command inside it; uname -r prints the kernel version.',
      solution: '$ docker run -d --name demo alpine sleep 600\n$ docker exec demo ps          # only sleep and ps: its own PID namespace\n$ docker exec demo uname -r    # kernel version inside\n$ uname -r                     # same version on the host: one shared kernel\n$ docker rm -f demo',
      lang: 'shell'
    }
  },
  'images-layers': {
    quiz: [
      { q: 'Which Dockerfile instructions in the lesson created file-system layers?', o: ['Only FROM', 'WORKDIR and CMD', 'Every line creates an equally sized layer', 'FROM, COPY and RUN'], a: 3,
        why: 'Steps that change files (COPY, RUN, and the base from FROM) create layers. WORKDIR and CMD are recorded as settings in the image config.' },
      { q: 'The api image is 175 MB. A new server already has python:3.12-slim (125 MB). About how much must it download?', o: ['50 MB', '175 MB', '125 MB', '0 MB'], a: 0,
        why: 'Layers that already exist are skipped (“Already exists”). Only the 1 KB, 48 MB and 2 MB layers travel: about 50 MB.' },
      { q: 'Two containers run from the same 175 MB image. Roughly how much disk do the image layers use?', o: ['350 MB', '175 MB, plus a thin writable layer per container', '175 MB per container plus a copy of the base', 'Nothing until a container writes a file'], a: 1,
        why: 'Image layers are read-only and shared. Each container only adds its own writable layer for the files it changes.' },
      { q: 'An app writes logs to /app/logs inside the container. What happens to them after docker rm?', o: ['They are saved into the image', 'They move to the next container automatically', 'They are deleted with the container’s writable layer', 'They stay in a hidden layer of the image'], a: 2,
        why: 'Writes go to the container’s writable layer, which is removed with the container. Ship logs to stdout or keep them in a volume.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The KumoCart api image suddenly grew by 300 MB. Find out which build step added the size, then fix a Dockerfile that downloads a file in one RUN and deletes it in the next.',
      hint: 'docker history lists each layer with its size. A delete only shrinks the image if it happens in the same RUN that created the file.',
      solution: '$ docker history kumocart/api:1.5   # find the big row\n\n# before: two layers, the file stays in the first\n#   RUN curl -o /tmp/data.zip https://example.com/data.zip\n#   RUN unzip /tmp/data.zip -d /data && rm /tmp/data.zip\n# after: one layer, the zip never stays in the image\nRUN curl -o /tmp/data.zip https://example.com/data.zip \\\n && unzip /tmp/data.zip -d /data \\\n && rm /tmp/data.zip',
      lang: 'dockerfile'
    }
  },
  'first-dockerfile': {
    quiz: [
      { q: 'What does EXPOSE 8080 do?', o: ['Opens port 8080 on the host', 'Documents that the app listens on 8080; publishing needs -p', 'Forwards host port 8080 to the container', 'Blocks every port except 8080'], a: 1,
        why: 'EXPOSE is metadata. Nothing is reachable from outside until you publish with -p host:container (or an orchestrator routes traffic).' },
      { q: 'Why copy package.json and package-lock.json before COPY src/?', o: ['npm ci cannot read files copied later', 'It makes the image smaller', 'So the slow npm ci layer stays cached when only source code changes', 'Docker requires JSON files first'], a: 2,
        why: 'A cached layer is reused only if its inputs did not change. Code edits then only rebuild the last COPY, not the dependency install.' },
      { q: 'Which line keeps the .env file with secrets out of the image?', o: ['A .dockerignore entry for .env', 'USER node', 'WORKDIR /app', 'ENV PORT=8080'], a: 0,
        why: '.dockerignore removes files from the build context, so COPY can never pick them up. The other lines do not filter files.' },
      { q: 'Why prefer CMD ["node", "src/server.js"] over CMD node src/server.js?', o: ['The JSON form is shorter', 'The shell form does not work with Node', 'The JSON form installs Node automatically', 'In exec form node runs as process 1 and receives stop signals directly'], a: 3,
        why: 'Shell form wraps the command in /bin/sh -c; the shell may not pass SIGTERM on, so docker stop waits and then kills the app.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a Dockerfile for KumoCart’s small Python <b>mailer</b> service: Python 3.12 slim base, dependencies in requirements.txt, code in mailer/, started with <code>python -m mailer</code>, running as a non-root user.',
      hint: 'Same order as the lesson: base, workdir, dependency files, install, code, then user and command. You may need to create a user first.',
      solution: 'FROM python:3.12-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY mailer/ ./mailer/\nRUN useradd --create-home app\nUSER app\nCMD ["python", "-m", "mailer"]',
      lang: 'dockerfile'
    }
  },
  'run-ports-volumes': {
    quiz: [
      { q: 'In docker run -p 3000:8080, which number is the host port?', o: ['8080', 'Both: they must be equal', '3000', 'Neither: -p sets the container’s internal port'], a: 2,
        why: 'The format is host:container. Traffic to localhost:3000 on the host is forwarded to port 8080 inside the container.' },
      { q: 'The db container wrote 1,240 orders without a volume. What happens after docker rm -f db?', o: ['The orders are lost with the writable layer', 'The orders move into the image', 'Docker keeps them until the next run', 'They are saved in the postgres:17 image'], a: 0,
        why: 'Without a volume, data lives in the container’s writable layer, which is deleted with the container.' },
      { q: 'Which is the best fit for a production database’s data?', o: ['A bind mount to your home folder', 'The container’s writable layer', 'An environment variable', 'A named volume (or managed storage) mounted at the data directory'], a: 3,
        why: 'A named volume is managed by Docker and outlives containers. Bind mounts suit development; the writable layer disappears with the container.' },
      { q: 'You edit ./src on your laptop and want the running dev container to see it at once. What do you use?', o: ['docker build again', 'A bind mount: -v "$PWD/src:/app/src"', '-p 3001:8080', 'docker commit'], a: 1,
        why: 'A bind mount maps a host folder into the container, so changes appear immediately. Rebuilding works too, but it is slow for every edit.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Start a local Redis for KumoCart’s cart service: reachable only from your own machine on port 6380, with its data kept in a named volume so it survives a restart. Then prove the data survives.',
      hint: 'Redis listens on 6379 inside and stores data in /data. Bind the published port to 127.0.0.1 to keep it local.',
      solution: '$ docker volume create cart-data\n$ docker run -d --name cache -p 127.0.0.1:6380:6379 \\\n    -v cart-data:/data redis:7 redis-server --appendonly yes\n$ docker exec cache redis-cli set cart:42 "3 items"\n$ docker rm -f cache\n$ docker run -d --name cache -p 127.0.0.1:6380:6379 \\\n    -v cart-data:/data redis:7 redis-server --appendonly yes\n$ docker exec cache redis-cli get cart:42   # "3 items"',
      lang: 'shell'
    }
  }
});
