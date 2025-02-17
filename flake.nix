{
  description = "React + Spring boot flake";

  inputs.nixpkgs.url = "github:nixos/nixpkgs/nixos-24.11";
  inputs.nixpkgs-unstable.url = "github:nixos/nixpkgs/nixos-unstable";
  inputs.flake-utils.url = "github:numtide/flake-utils";

  outputs = { self, nixpkgs, nixpkgs-unstable, flake-utils }:
    flake-utils.lib.eachDefaultSystem (system:
      let
        pkgs = nixpkgs.legacyPackages.${system};
        unstable = nixpkgs-unstable.legacyPackages.${system};
      in
      {
        devShell = pkgs.mkShell
          {
            nativeBuildInputs = with pkgs; [
              # vite # not required
              unstable.bun
              jdk # jdk 21
              (pkgs.writeShellScriptBin "init" ''
                #!/usr/bin/env bash
                cd frontend
                bun install
                cd ../backend
                ./mvnw clean install
              '')
            ];

            buildInputs = [ ];

            # You must have a database named "team15" in your local Postgres
            SPRING_DATASOURCE_URL="jdbc:postgresql://localhost:5432/team15";

            DEV_ENV_LOADED = "You have successfully loaded into the dev environment!";
          };
      });
}

