#!/bin/bash
set -e

echo "Iniciando WordPress..."
if [ "$#" -eq 0 ]; then
  set -- apache2-foreground
fi

docker-entrypoint.sh "$@" &
apache_pid="$!"

stop_wordpress() {
  kill -TERM "$apache_pid" 2>/dev/null || true
  wait "$apache_pid" 2>/dev/null || true
}
trap stop_wordpress TERM INT

echo "Aguardando WordPress e banco de dados ficarem prontos..."
until wp core is-installed --allow-root --path=/var/www/html >/dev/null 2>&1; do
  if wp core install \
    --allow-root \
    --path=/var/www/html \
    --url="${WORDPRESS_URL:-http://localhost:8080}" \
    --title="${WORDPRESS_TITLE:-MTN CRUD}" \
    --admin_user="${WORDPRESS_ADMIN_USER:-mtn_admin}" \
    --admin_password="${WORDPRESS_ADMIN_PASSWORD:-Mtn@2025!}" \
    --admin_email="${WORDPRESS_ADMIN_EMAIL:-rh@mtn.com.br}" \
    --skip-email >/dev/null 2>&1; then
    break
  fi

  sleep 3
done

echo "Ativando plugins..."
wp plugin activate advanced-custom-fields --allow-root --path=/var/www/html >/dev/null 2>&1 || true
wp plugin activate mtn-crud --allow-root --path=/var/www/html >/dev/null 2>&1 || true

echo "Ajustando permissoes de upload..."
mkdir -p /var/www/html/wp-content/uploads
chown -R www-data:www-data /var/www/html/wp-content/uploads
chmod -R u+rwX,g+rwX /var/www/html/wp-content/uploads

wp option update home "${WORDPRESS_URL:-http://localhost:8080}" --allow-root --path=/var/www/html >/dev/null 2>&1 || true
wp option update siteurl "${WORDPRESS_URL:-http://localhost:8080}" --allow-root --path=/var/www/html >/dev/null 2>&1 || true
wp rewrite structure '/%postname%/' --allow-root --path=/var/www/html >/dev/null 2>&1 || true
wp rewrite flush --allow-root --path=/var/www/html >/dev/null 2>&1 || true

echo "Setup concluido!"
wait "$apache_pid"
