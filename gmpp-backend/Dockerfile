FROM eclipse-temurin:17-jre-alpine

WORKDIR /app

RUN addgroup -S gmpp && adduser -S gmpp -G gmpp

COPY target/*.jar app.jar

RUN mkdir -p /app/uploads && chown -R gmpp:gmpp /app

USER gmpp
EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
