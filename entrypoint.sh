set -e

if [ -f .env ]; then
  NODE_ENV=$(grep -E '^NODE_ENV=' .env | cut -d '=' -f2)
fi

log() {
  echo "[$(date +'%Y-%m-%dT%H:%M:%S%z')]: $*"
}

{
  log "Running database migrations..."
  NODE_ENV="$NODE_ENV" npx sequelize-cli db:migrate
  log "Migrations completed successfully."
} || {
  log "Migrations failed. Starting application without migrations..."
}

log "Starting Node.js server..."
exec node ./app/server.js