#!/usr/bin/env bash
# Creates the Azure resources for Study Space. Run on your own computer after
# `az login` (needs the Azure CLI). This creates billable resources.
#
#   DNS_LABEL=my-study-space bash deploy/azure/provision.sh
#
# Optional: LOCATION (default centralindia), RESOURCE_GROUP (study-space),
# VM_SIZE (Standard_B2ats_v2), DB_SERVER (<label>-db), SKIP_DB=1 for
# guest-only play without a database.
set -euo pipefail

DNS_LABEL="${DNS_LABEL:?Set DNS_LABEL: it becomes <label>.<region>.cloudapp.azure.com}"
LOCATION="${LOCATION:-centralindia}"
RESOURCE_GROUP="${RESOURCE_GROUP:-study-space}"
VM_NAME=study-space-vm
VM_SIZE="${VM_SIZE:-Standard_B2ats_v2}"
NSG=study-space-nsg
DB_SERVER="${DB_SERVER:-${DNS_LABEL}-db}"

command -v az >/dev/null || { echo "Install the Azure CLI first: https://aka.ms/azure-cli"; exit 1; }
az account show --query name -o tsv || { echo "Run: az login"; exit 1; }

echo "==> Resource group ${RESOURCE_GROUP} in ${LOCATION}"
az group create --name "$RESOURCE_GROUP" --location "$LOCATION" -o none

echo "==> Virtual machine (${VM_SIZE}, Ubuntu 24.04)"
az vm create -g "$RESOURCE_GROUP" -n "$VM_NAME" \
  --image Canonical:ubuntu-24_04-lts:server:latest --size "$VM_SIZE" \
  --admin-username azureuser --generate-ssh-keys \
  --os-disk-size-gb 64 --storage-sku Premium_LRS \
  --nsg "$NSG" --public-ip-sku Standard --public-ip-address-allocation static \
  --public-ip-address-dns-name "$DNS_LABEL" -o none

echo "==> Network rules (SSH is already open)"
az network nsg rule create -g "$RESOURCE_GROUP" --nsg-name "$NSG" -n study-space-tcp \
  --priority 1010 --access Allow --direction Inbound --protocol Tcp \
  --destination-port-ranges 80 443 3478 -o none
az network nsg rule create -g "$RESOURCE_GROUP" --nsg-name "$NSG" -n study-space-udp \
  --priority 1020 --access Allow --direction Inbound --protocol Udp \
  --destination-port-ranges 3478 49152-49351 -o none

PUBLIC_IP="$(az vm show -d -g "$RESOURCE_GROUP" -n "$VM_NAME" --query publicIps -o tsv)"
DOMAIN="$(az vm show -d -g "$RESOURCE_GROUP" -n "$VM_NAME" --query fqdns -o tsv)"

DATABASE_URL=
if [ -z "${SKIP_DB:-}" ] && az postgres flexible-server show -g "$RESOURCE_GROUP" -n "$DB_SERVER" -o none 2>/dev/null; then
  echo "==> ${DB_SERVER} already exists; leaving it and its password as they are"
elif [ -z "${SKIP_DB:-}" ]; then
  echo "==> Azure Database for PostgreSQL (${DB_SERVER}, takes a few minutes)"
  # The prefix satisfies Azure's password rules and every character is URL-safe.
  DB_PASSWORD="Az1-$(openssl rand -hex 20)"
  az postgres flexible-server create -g "$RESOURCE_GROUP" -n "$DB_SERVER" --location "$LOCATION" \
    --tier Burstable --sku-name Standard_B1ms --storage-size 32 --version 16 \
    --admin-user study --admin-password "$DB_PASSWORD" \
    --public-access "$PUBLIC_IP" --yes -o none
  az postgres flexible-server db create -g "$RESOURCE_GROUP" --server-name "$DB_SERVER" --name study_space -o none
  DATABASE_URL="postgresql://study:${DB_PASSWORD}@${DB_SERVER}.postgres.database.azure.com:5432/study_space?sslmode=require"
fi

echo
echo "Azure is ready. Next:"
echo "  ssh azureuser@${DOMAIN}"
echo "  git clone <your repo url> study-space-setup && cd study-space-setup/deploy/azure"
if [ -n "$DATABASE_URL" ]; then
  echo "  REPO_URL=<your repo url> DOMAIN=${DOMAIN} DATABASE_URL='${DATABASE_URL}' bash setup.sh"
  echo "Keep that DATABASE_URL private; it contains the database password and is shown only now."
else
  echo "  REPO_URL=<your repo url> DOMAIN=${DOMAIN} bash setup.sh"
fi
