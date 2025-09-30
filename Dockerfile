FROM node:20-alpine

# Install dependencies yang dibutuhkan Prisma & curl untuk healthcheck
RUN apt-get update && apt-get install -y \
    openssl \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Set working directory
WORKDIR /app

# Copy only package files first (layer caching)
COPY package*.json ./

# Install dependencies (gunakan --omit=dev untuk production jika perlu)
RUN npm install

# Copy the rest of the application
COPY . .

# Set timezone
ENV TZ=Asia/Jakarta

# Generate Prisma Client di dalam container (agar cocok dengan lib di image)
RUN npx prisma generate

# Health check (pastikan port sesuai dengan app kamu)
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:5003/api/v1/health || exit 1

# Expose port (ubah jika app kamu listen di port lain)
EXPOSE 5003

# Jalankan aplikasi
CMD ["npm", "start"]
