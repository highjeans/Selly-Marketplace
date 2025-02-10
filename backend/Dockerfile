FROM amazoncorretto:21-alpine-jdk AS base

FROM base AS build
WORKDIR /usr/src/app
# See .dockerignore for files that are not copied
COPY . .
RUN ./mvnw package -Dmaven.test.skip=true

# Release
FROM base AS release
COPY --from=build /usr/src/app/target/team15.jar .
CMD ["java", "-jar", "team15.jar"]
