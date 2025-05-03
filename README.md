# Selly Marketplace (Team 15)

   - Tahasin M. txm245@student.bham.ac.uk
   - Hux L. hxl407@student.bham.ac.uk
   - Vivan W. vxw397@student.bham.ac.uk
   - Joshua R. jxr133@student.bham.ac.uk
   - Jamal B. jxb1498@student.bham.ac.uk 
   - Frederick S. fxs309@student.bham.ac.uk
   - Sam S. sxa1832@student.bham.ac.uk

# Required software

To run the code from this repository requires at least:

- `git` - any modern version - to clone this repository

The development environment is managed by a nix dev shell which will provide you with all* the tools you need to be able to run the project. Using nix with a flake.lock ensures that both the Linux and MacOS platforms will retain version parity.

PostgreSQL 16+ will need to be installed on your local machine (with your preferred package manager) and have it's service running with a "team15" database owned by the `team15` user which should also have `team15` as it's password.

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


# Run the application in development mode:

For development the backend and frontend are run separately. Both run in the foreground and so separate terminals should be used. Both exit cleanly when you stop the process using `CTRL+C`.

## Backend

To start the backend run the Maven wrapper in the backend directory:
```sh
cd backend/
./mvnw spring-boot:run
```
This exposes the API on port `8080` with CORS protections disabled.
The backend must be re-started for any changes to take effect.

The `MAIL_` environment variables are used to provide email information to the
app. If you wish to test the account activation or password reset services
please provide a username and password as follows:
```sh
MAIL_USERNAME="myemail@addre.ss" MAIL_PASSWORD="myemailpassword" ./mvnw spring-boot:run
```

## Frontend

To start the frontend run the Bun command (installed by the nix development shell) in the frontend directory:
```sh
cd frontend/
bun run dev
```

This hosts the frontend on port `5173` and can be accessed from your web browser.

In order to access the frontend on a different device (eg: for mobile testing) you will need to host it on your local IP:
```sh
cd frontend/
VITE_API_URL="http://LOCALIP:8080" VITE_PUBLIC_URL="http://LOCALIP:5173" bun run dev --host
```
Where `LOCALIP` is the IP address of the host device on the local network (eg: `192.168.0.34`).

# Changes for team project 2024

Added a GDPR policy that can be found at `frontend/src/pages/gdpr-policy.tsx`, accessible on the frontend from the page footer.

