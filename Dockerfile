# Common build stage
FROM node:20 as common-build-stage

# Set the working directory
WORKDIR /usr/src/app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the app
COPY . .

# Build the TypeScript code
RUN npm run build

# Expose the desired port (default 3000)
EXPOSE 5000

# Run the compiled JavaScript
CMD ["node", "dist/server.js"]
