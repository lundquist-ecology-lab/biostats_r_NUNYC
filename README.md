# Biostatistics Lab - R Console

A web-based R coding environment for biostatistics coursework. Students open a browser, write R code, and see output and plots — no local R installation needed.

## How it works

- **Frontend** — a code editor and console in the browser
- **API gateway** — receives code submissions and queues them as jobs
- **R workers** — 3 workers pick up jobs from the queue, run them in R, and write back the output
- **nginx** — serves the frontend and routes API requests

Each job runs in a fresh R process, so sessions are fully isolated between users.

## Requirements

- Docker
- Docker Compose

## Starting the app

```bash
docker compose up -d --build
```

The app will be available at `http://localhost`.

## Stopping the app

```bash
docker compose down
```

## Using the editor

- Write R code in the editor on the left
- Click **Run Code** or press **Ctrl+Enter** to run it
- Output appears in the console on the right
- Plots appear below the console
- Type `?functionname` and run it to pull up R documentation (e.g. `?lm`)

## Viewing logs

```bash
docker compose logs -f
```

## Resources

- [Official R Project](https://www.r-project.org/)
- [R Documentation](https://www.rdocumentation.org/)
