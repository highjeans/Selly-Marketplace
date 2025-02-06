FROM openjdk:21-jdk-alpine as base
WORKDIR /usr/src/app

FROM base as build
# See .dockerignore for files that are not copied
COPY . .
RUN ./mvnw clean test package

# Release
FROM base as release
COPY --from=build target/*.jar .
CMD ["java", "-jar", "./*.jar"]
