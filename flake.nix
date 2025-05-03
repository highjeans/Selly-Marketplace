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
              husky
              unstable.bun
              jdk # jdk 21
              (pkgs.writeShellScriptBin "init" ''
                #!/usr/bin/env bash
                cd frontend
                bun install
                cd ../backend
                ./mvnw clean dependency:resolve
              '')
            ];

            buildInputs = [ ];

            shellHook = ''
              husky install
            '';

            VITE_API_URL = "http://localhost:8080";
            VITE_PUBLIC_URL = "http://localhost:5173";
            MAIL_USERNAME = "";
            MAIL_PASSWORD = "";
            VITE_KEY = "YWFhYWFhYWFhYWFhYQ==";
            DEV_ENV_LOADED = "You have successfully loaded into the dev environment!";
          };
      });
}
