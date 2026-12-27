# Stage 1: Build Spring Boot JAR with JDK 21 & Maven
FROM maven:3.10.2-eclipse-temurin-27 AS build
WORKDIR /workspace

COPY pom.xml .
RUN mvn -B -q dependency:go-offline

COPY src ./src
RUN mvn -B -q clean package -DskipTests

# Stage 2: Lightweight JRE 21 Runtime (tuned for 512MB Free Tier containers like Render)
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

RUN addgroup -S tripmate && adduser -S tripmate -G tripmate \
    && mkdir -p /app/data /app/uploads && chown -R tripmate:tripmate /app

COPY --from=build /workspace/target/*.jar /app/app.jar

ENV SERVER_ADDRESS=0.0.0.0
ENV PORT=8080
ENV JAVA_TOOL_OPTIONS="-Xmx360m -Xss512k"

USER tripmate
EXPOSE 8080

ENTRYPOINT ["java", "-jar", "/app/app.jar"]
