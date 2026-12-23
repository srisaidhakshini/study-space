# Deploying Study Space on Azure

One Azure VM serves the site, runs the game server, handles HTTPS and relays
voice. Accounts are stored in Azure Database for PostgreSQL. Caddy serves the
site and proxies the game API and WebSocket to the Node server, so the browser
talks to a single address and there is no cross-origin setup.

```
browser ──https/wss──> Caddy :443 ──> static client files
                                 └──> Node game server 127.0.0.1:2567
                                          └──> Azure Database for PostgreSQL
browser <──voice audio (direct, peer to peer)──> browser
browser ──udp/tcp──> coturn :3478   (only when a direct link is impossible)
```

## Cost

Azure has no permanently free VM. A free account includes 750 hours a month of
the B1s, B2pts v2 and B2ats v2 VM sizes for 12 months; Azure for Students gives
credit instead. The database, public IP address and disk may be billed: check
the [free services page](https://azure.microsoft.com/pricing/free-services)
and set a budget alert in Cost Management.

## 1. Create the Azure resources

On your own computer, with the
[Azure CLI](https://aka.ms/azure-cli) installed:

```bash
az login
```

```bash
DNS_LABEL=my-study-space bash deploy/azure/provision.sh
```

`DNS_LABEL` must be unused in the region; the site becomes
`https://<label>.<region>.cloudapp.azure.com`. The script creates:

| Resource | Details |
| --- | --- |
| Resource group | `study-space`, in `centralindia` (`LOCATION=` to change) |
| VM | Ubuntu 24.04, `Standard_B2ats_v2` (`VM_SIZE=` to change), user `azureuser` |
| Public IP | Static, with the DNS label |
| Network security group | SSH, TCP 80/443/3478, UDP 3478 and 49152-49351 |
| PostgreSQL flexible server | `Standard_B1ms`, reachable from the VM's address (`SKIP_DB=1` to skip) |

If a size or region is unavailable for your subscription, pick another with
`VM_SIZE=` or `LOCATION=`. SSH is open to every address; narrow the
`default-allow-ssh` rule to your own IP if you can.

## 2. Set up the VM

The script ends by printing the exact commands. They look like this:

```bash
ssh azureuser@<domain>
git clone <your repo url> study-space-setup && cd study-space-setup/deploy/azure
REPO_URL=<your repo url> DOMAIN=<domain> DATABASE_URL='<printed url>' bash setup.sh
```

- The repository must be reachable from the VM. A public GitHub repo works as
  is; a private one needs a deploy key or token in the URL.
- This must be on a branch that contains `deploy/azure/` (merge or push
  first). Use `BRANCH=<name>` if it is not `main`.
- For your own domain, point an A record at the VM's IP first and pass it as
  `DOMAIN`.

When it finishes, open `https://<domain>`.

## Checking it works

```bash
curl -s https://<domain>/health     # {"ok":true}
curl -s https://<domain>/api/ice    # STUN plus a turn: entry with credentials
systemctl status study-space caddy coturn
journalctl -u study-space -f        # game server log
```

For voice, open the site in two browsers (different networks if possible),
join the same server, click **Join voice** in both and allow the microphone.

## Updating

After pushing to the branch, on the VM:

```bash
bash /opt/study-space/deploy/azure/update.sh
```

This applies new database migrations and restarts the game server, which ends
everyone's current session (the world is held in memory), so do it when nobody
is studying.

## Things worth knowing

- **One server process only.** Rooms live in memory; do not run two copies.
- **Settings** are in `/etc/study-space.env`: `AUTH_SECRET`, `DATABASE_URL`,
  `TURN_HOST` and `TURN_SECRET`. The last two feed `/api/ice`, and the secret
  must match `/etc/turnserver.conf`. Setup keeps existing values on re-runs.
- **Voice relay limits:** the relay is only used when two people cannot connect
  directly. It is set to refuse relaying into private networks and Azure's
  platform addresses, and caps usage per user.
- **Data:** accounts are in PostgreSQL, which Azure backs up automatically. The
  buddy tree is a file, `/opt/study-space/.study-tree.json`, on the VM's disk.
- **Removing everything:** `az group delete --name study-space` deletes all
  the resources above, including the database, and stops the charges.
- These scripts have not been run against a real Azure subscription; if a step
  fails, the script stops there.
