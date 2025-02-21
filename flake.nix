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

            VITE_API_URL = "https://localhost:8080/";
            VITE_PUBLIC_URL = "https://test.com"; # TODO: Replace with real value
            DEV_ENV_LOADED = "You have successfully loaded into the dev environment!";
          };
      });
}

