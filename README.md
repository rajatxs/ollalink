# Ollalink

A simple web application to interact with Ollama.

## Features

- User Authentication
- Model Selection
- Chat and Message History

## Prerequisites

Before you begin, ensure that the following software is installed on your system:

- Node.js (v18 or higher)
- npm (comes with Node.js)
- PostgreSQL (v15 or higher)

## Installation

1. Clone this repository and navigate to the appropriate directory:

```shell
git clone https://github.com/rajatxs/ollalink-core.git
cd ollalink-core
```

2. Install dependencies:
   
```shell
npm install
```

3. Create `.env` file at the root of the project with following configuration:

```shell
OL_OLLAMA_SERVER_URL="<Ollama server URL>"
OL_HOSTNAME="<Server hostname>"
OL_PORT="<Server port>"
OL_POSTGRES_URL="<Postgres URL>"
CLERK_PUBLISHABLE_KEY="<Clerk Publishable Key>"
CLERK_SECRET_KEY="<Clerk Secret Key>"
```

4. Create `.env` file in `apps/web` directory with following configuration:

```shell
VITE_SERVER_URL="<Server URL>"
VITE_CLERK_PUBLISHABLE_KEY="<Clerk Publishable Key>"
VITE_DEFAULT_MODEL_ID="<Default Ollama Model ID>"
```

## Getting Started

To start the server in development mode:
```shell
npm run dev
```

To start the server in production mode:
```shell
npm run start
```

## License

ISC License

For more information or inquiries, please reach out to the project owner: Rajat (rajatxt@proton.me)
