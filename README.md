# Seminario de Lenguajes JS

## Instalar docker
* **Windows**: [Link de descarga](https://hub.docker.com/editions/community/docker-ce-desktop-windows/)
* **macOS**: [Link de descarga](https://docs.docker.com/docker-for-mac/install/)
* **GNU/Linux**:
```bash
# Establecer el repositorio
$ sudo apt install apt-transport-https ca-certificates curl gnupg-agent software-properties-common
$ curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo apt-key add -
$ sudo add-apt-repository "deb [arch=amd64] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable"

# Instalar docker
$ sudo apt-get update
$ sudo apt-get install docker-ce docker-ce-cli containerd.io

# Instalar docker-compose
$ sudo curl -L "https://github.com/docker/compose/releases/download/1.28.4/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
$ sudo chmod +x /usr/local/bin/docker-compose
$ sudo ln -s /usr/local/bin/docker-compose /usr/bin/docker-compose
```

## Instalar dependencias del proyecto
```bash
$ docker-compose run backend npm install
```

## Correr la aplicación
```bash
$ docker-compose up
```
