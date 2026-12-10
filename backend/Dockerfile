FROM php:8.2-apache

# Install system dependencies and PHP MongoDB extension
RUN apt-get update && apt-get install -y --no-install-recommends \
    libssl-dev \
    pkg-config \
    unzip \
    git \
    && pecl install mongodb-1.21.16 \
    && docker-php-ext-enable mongodb \
    && a2enmod rewrite headers \
    && rm -rf /var/lib/apt/lists/*

# Install Composer
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

# Install backend Composer dependencies
COPY composer.json ./
RUN composer install --no-dev --optimize-autoloader --no-interaction

# Copy backend source
COPY . .

# Ensure upload and log directories exist and are writable by Apache
RUN mkdir -p /var/www/html/uploads/items /var/www/html/logs \
    && chown -R www-data:www-data /var/www/html/uploads /var/www/html/logs

# Enable .htaccess overrides
RUN sed -i 's/AllowOverride None/AllowOverride All/g' /etc/apache2/apache2.conf

# Bind Apache to Render/Railway dynamic PORT (defaults to 80)
CMD ["sh", "-c", "PORT=${PORT:-80}; sed -i \"s/Listen 80/Listen ${PORT}/g\" /etc/apache2/ports.conf; sed -i \"s/<VirtualHost \\*:80>/<VirtualHost *:${PORT}>/g\" /etc/apache2/sites-available/000-default.conf; apache2-foreground"]
