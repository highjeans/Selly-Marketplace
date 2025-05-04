# Selly Marketplace (Team 15)

Team members:
   - Tahasin M. txm245@student.bham.ac.uk
   - Hux L. hxl407@student.bham.ac.uk
   - Vivan W. vxw397@student.bham.ac.uk
   - Joshua R. jxr133@student.bham.ac.uk
   - Jamal B. jxb1498@student.bham.ac.uk
   - Frederick S. fxs309@student.bham.ac.uk
   - Sam S. sxa1832@student.bham.ac.uk

# GDPR Policy

The GDPR Policy for this project is at https://team15.bham.team.

# Required software

To run the code from this repository requires at least:

- `git` - any modern version - to clone this repository

The development environment is managed by a nix dev shell which will provide you with all* the tools you need to be able to run the project. Using nix with a flake.lock ensures that both the Linux and MacOS platforms will retain version parity.

PostgreSQL 16+ will need to be installed on your local machine (with your preferred package manager) and have it's service running with a "team15" database owned by the `team15` user which should also have `team15` as it's password.

### NON-NIX Tutorial (although nix is recommended)
If you wish to not use nix then please install the following packages
- `bun` (>= 1.2.0)
- `husky`
- `jdk` (Use JDK 21)
- `mvn` (Optional, can use ./mvnw instead)

Set the following environment variables:
```sh
export VITE_API_URL="http://localhost:8080"
export VITE_PUBLIC_URL="http://localhost:5173"
export VITE_KEY="YWFhYWFhYWFhYWFhYQ=="
export DEV_ENV_LOADED="You have successfully loaded into the dev environment!"
export MAIL_USERNAME="" # these can be set but its not necessary unless you need email service to work locally
export MAIL_PASSWORD=""
```


### Install and configure nix
On non-nixos machines run the following in your preferred shell.

```sh
sh <(curl -L https://nixos.org/nix/install) --daemon
```

Follow the prompts and enter `y` for all prompts

After installing nix you need to restart your shell (open and close your terminal) and test whether the nix command is accessible and you should get an output.

```sh
% which nix
/run/current-system/sw/bin/nix
```

If you get an error or nothing is printed this means that nix has not been installed successfully.

To enter the dev shell you first need to enable the `nix-command` and `flakes`. To do so, with your preferred editor append the following to `/etc/nix/nix.conf`

```conf
experimental-features = nix-command flakes
```

For NixOS machines you can add the following to your `/etc/nixos/configuration.nix` and rebuild your system
```nix
nix.settings.experimental-features = [ "nix-command" " flakes" ];
```

Now you should be able to enter the directory of the team project and run `nix develop` to enter the dev shell.
```sh
% cd team15 # enter team project
% nix develop # this may take a while when running for the first time as it downloads the flake inputs and programs
% echo $DEV_ENV_LOADED
You have successfully loaded into the dev environment! # you should be able to see this to verify that you are in the dev environment
```

### Use direnv to automatically enter dev environment (optional)

Typing `nix-develop` each time you enter the team project folder may get tiring so there is a `.envrc` at the root of the project which allows for `direnv` to automatically enter the dev shell. This will also put you into a `zsh` shell rather than a `bash` shell if you have `zsh` set as your shell.

#### Install direnv
You can install direnv with your distro's package manager but it is recommended that you do so with nix which you should already have installed by running the following command

```sh
nix profile install nixpkgs#nix-direnv nixpkgs#direnv
```

#### Add shell hook

If you are on zsh add the following to your `~/.zshrc`
```sh
eval "$(direnv hook zsh)"
```

and if you are on bash, add the following to your `~/.bashrc`

```sh
eval "$(direnv hook bash)"
```

#### Restart shell and whitelist project

After restarting your shell you should navigate to this project's directory and run `direnv allow` to whitelist this folder to be automatically loaded.

```sh
% cd team15
% direnv allow
```

After running direnv allow your shell should automatically load the dev environment.
You can verify whether you are in the dev environment by running the following

``` sh
% echo $DEV_ENV_LOADED
You have successfully loaded into the dev environment! # if you don't see this output then you are NOT in the dev environment
```

If the dev environment does not load then you may have forgotten to add your shell hook.

### Install Dependencies

After entering the dev shell you can ensure the project's dependencies are installed (through bun/maven) by running the init script (available inside flake.nix)

```sh
% init
```

If you are not using the nix shell, you may install dependencies by running `bun install` in the frontend folder and `./mvnw clean dependency:resolve` (or `mvnw.cmd clean dependency:resolve` if you are on Windows).

# Run the application

### Backend on port 8080 - must restart every code change

In a terminal, `clone` the repo, `cd` into the cloned folder then cd into the backend folder do on linux/mac:

```
./mvnw spring-boot:run
```

or Windows:

```
mvnw.cmd spring-boot:run
```

This compiles and runs the backend

### For frontend development on port 5173 - automatically updated frontend

`bun run dev` within the frontend folder

This compiles and runs the frontend only, the back end needs to be running. open a web browser at http://localhost:5173, it will show front end changes straight away.

### Warning

Both the frontend and the backend need to be running at the same time for full functionality.

### Docker compose containerised run

In a terminal, `clone` the repo, `cd` into the folder.

Ensure you are authenticated with ghcr: https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry

Once done, you will need to add some environment variables to make sure the backend runs properly. These are listed below:

- MAIL\_USERNAME
- MAIL\_PASSWORD
- URL (make sure this is frontend url + "/api")
- SPRING\_DATASOURCE\_PASSWORD
- SPRING\_DATASOURCE\_URL (make sure the database name is the same as the username)
- SPRING\_DATASOURCE\_USERNAME

You may change existing env variables as you like by modifying the env variables in the compose file.

You will need to also add the `POSTGRES_USER` and `POSTGRES_PASSWORD` to the database environment as per the env variables for the backend (make sure user and password match)

Once done, you can then run the app through docker with `docker compose up -d`

#### Warning

Even though the app will work, the frontend is compiled to have the frontend url and backend url be `https://team15.bham.team` and `https://team15.bham.team/api`. To make sure running locally is possible, the `local.compose.yaml` file is a compose file that will build the frontend before starting the container. You will need to set the following env variables for the frontend to work:

- VITE\_PUBLIC\_URL: the url the frontend will run on
- VITE\_API\_URL: the url the backend will be ran on (usually this is VITE\_PUBLIC\_URL/api when running inside docker)
- VITE\_KEY: the key to encrypting and decrypting private keys stored on the browser (IMPORTANT: This must be a base64 encoded string or else the app will not work as expected).

Lastly, if you use the ghcr frontend container, you *may* notice that the VITE\_KEY environment variable is not used at all. This is true only for security reasons, locally it does not matter if the key can be read from the browser console.
