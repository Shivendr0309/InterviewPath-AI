# Self-hosting Piston for CodeLab

CodeLab uses a Piston-compatible API. The InterviewPath AI backend does not execute submitted source code itself.

## Important hosting requirement

Piston is open-source software, but its public API is no longer freely available. A self-hosted instance needs a separate Linux machine with Docker, Docker Compose, cgroup v2, and enough CPU/RAM/disk for the language runtimes. Do not try to run the privileged Piston container inside the existing Render Node web service.

Official documentation:
- https://github.com/engineer-man/piston
- https://piston.readthedocs.io/en/latest/api-v2/

## 1. Provision the execution host

Use a dedicated Linux VPS or server. Enable cgroup v2 and install Docker Engine, Docker Compose, Git, and Node.js 15 or newer.

Piston requires privileged container capabilities for its Isolate-based sandbox. Follow the official Piston installation guide on the dedicated host; do not grant these privileges to the InterviewPath AI application container.

## 2. Install Piston

Follow the official all-in-one installation:

```bash
git clone https://github.com/engineer-man/piston
cd piston
docker-compose up -d api
cd cli
npm install
cd ..
```

The API starts on port 2000. The API initially has no language packages installed.

Install the initial CodeLab runtimes using the Piston CLI (run from the cloned Piston directory):

```bash
cli/index.js ppman install gcc
cli/index.js ppman install python
cli/index.js ppman install node
cli/index.js ppman install java
cli/index.js ppman install go
cli/index.js ppman install rust
cli/index.js ppman install php
cli/index.js ppman install ruby
cli/index.js ppman install kotlin
cli/index.js ppman install swift
cli/index.js ppman install dotnet
cli/index.js ppman install bash
```

Package names and availability can change; check `cli/index.js ppman list` before installing. CodeLab resolves runtime names and versions from Piston's live `/api/v2/runtimes` response. A language is usable only after its matching runtime is installed.

## 3. Secure the API

Do not expose Piston's port 2000 directly to the public internet. Place it behind a private network or a TLS reverse proxy that:
- accepts traffic only from the InterviewPath AI backend;
- requires a strong bearer token;
- enforces request-size and connection limits;
- does not expose the Piston management or package-installation interface publicly.

Piston itself is a privileged execution service. Keep the host patched, restrict administrative access, monitor resource use, and review Piston's security guidance before accepting untrusted public traffic.

## 4. Configure InterviewPath AI

Set this environment variable on the backend service:

```env
PISTON_API_URL=https://your-private-piston-host/api/v2
PISTON_API_TOKEN=your-long-random-proxy-token
```

`PISTON_API_TOKEN` is optional when the Piston endpoint is reachable only over a trusted private network. If your reverse proxy requires a bearer token, configure the same token here.

Remove the old `JUDGE0_API_URL`, `JUDGE0_API_KEY`, and `JUDGE0_API_HOST` variables after switching the backend to Piston.

Restart or redeploy the backend after setting the variables. The health check is:

```bash
curl https://your-private-piston-host/api/v2/runtimes
```

The response should be a JSON array containing the installed language runtimes.

## 5. Verify CodeLab

After the backend is configured:
1. Sign in to InterviewPath AI.
2. Open CodeLab and run a short C++ program.
3. Repeat with Python and JavaScript after confirming those runtimes are installed.
4. Check that standard input, compiler errors, runtime errors, and execution history behave as expected.

The API adapter enforces source/input limits, a 25-second upstream request timeout, bounded execution time and memory request values, and output truncation. Piston's host-level sandbox and firewall remain essential; application-level checks are not a substitute for sandbox isolation.

## Current limitations

- Runtime availability depends on the packages installed on the Piston host.
- SQL is not offered as a CodeLab language in this Piston setup.
- Piston's standard execute endpoint is request/response; interactive stdin after a program starts is not supported by this integration.
- Execution time and memory metrics are not currently returned in the CodeLab history because the Piston response schema does not provide the Judge0-style metrics used by the old UI.
- This repository change prepares the integration; it does not provision or pay for the separate execution server.
