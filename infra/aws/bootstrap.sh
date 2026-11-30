#!/usr/bin/env bash
# Bridgelyn — create (or update) the production server on AWS.
#
# Run in AWS CloudShell (the >_ icon at the top of the AWS console):
#
#   bash <(curl -fsSL https://raw.githubusercontent.com/JerilJoy1310/BridgeLyn-V2.0/main/infra/aws/bootstrap.sh) you@example.com
#
# The e-mail is optional; it receives AWS billing alerts.
# What it does: installs Terraform, creates the deploy SSH key, keeps the
# Terraform state in S3, shows the plan, asks "yes", creates the server, then
# prints the DNS records and GitHub secrets to set. Safe to re-run: it reuses
# the saved state, key and checkout, and only changes what differs.
#
# Region: Mumbai (ap-south-1) by default. Accounts that can't use it — e.g.
# the new AWS experience, which locks each project to one Region (India →
# Sydney) — fall back to the console's Region automatically.
# Optional overrides: BRIDGELYN_REGION, BRIDGELYN_INSTANCE_TYPE (e.g.
# m7i-flex.large on a Free plan account).
set -euo pipefail

REGION="${BRIDGELYN_REGION:-ap-south-1}"
INSTANCE_TYPE="${BRIDGELYN_INSTANCE_TYPE:-t3a.large}"
ALERT_EMAIL="${1:-${BRIDGELYN_ALERT_EMAIL:-}}"
REPO_URL="https://github.com/JerilJoy1310/BridgeLyn-V2.0.git"
BRANCH="${BRIDGELYN_BRANCH:-main}"
WORK="$HOME/bridgelyn"
KEY="$HOME/.ssh/bridgelyn_deploy"
TF_FALLBACK_VERSION="1.12.2"

say() { printf '\n\033[1;32m==> %s\033[0m\n' "$*"; }
die() { printf '\n\033[1;31mERROR: %s\033[0m\n' "$*" >&2; exit 1; }

command -v aws >/dev/null 2>&1 || die "Run this in AWS CloudShell (or anywhere the AWS CLI is signed in)."
ACCOUNT_ID="$(aws sts get-caller-identity --query Account --output text 2>/dev/null)" \
  || die "The AWS CLI is not signed in."

# Pick a Region this account is allowed to use.
region_ok() { aws ec2 describe-availability-zones --region "$1" --output text >/dev/null 2>&1; }
if ! region_ok "$REGION"; then
  CONSOLE_REGION="${AWS_REGION:-${AWS_DEFAULT_REGION:-}}"
  if [ -n "$CONSOLE_REGION" ] && [ "$CONSOLE_REGION" != "$REGION" ] && region_ok "$CONSOLE_REGION"; then
    say "This AWS account can't create resources in $REGION; using its own Region, $CONSOLE_REGION."
    REGION="$CONSOLE_REGION"
  else
    die "This AWS account can't create resources in $REGION. Set BRIDGELYN_REGION to a Region it can use."
  fi
fi
case "$REGION" in
  ap-south-1)     PLACE="Mumbai";  BUDGET=60 ;;
  ap-southeast-2) PLACE="Sydney";  BUDGET=100 ;;
  *)              PLACE="$REGION"; BUDGET=100 ;;
esac
case "$REGION:$INSTANCE_TYPE" in
  ap-south-1:t3a.large)          COST="about US\$45/month" ;;
  ap-south-1:m7i-flex.large)     COST="about US\$82/month" ;;
  ap-southeast-2:t3a.large)      COST="about US\$80/month" ;;
  ap-southeast-2:m7i-flex.large) COST="about US\$96/month" ;;
  *)                             COST="see calculator.aws" ;;
esac
say "AWS account $ACCOUNT_ID, Region $REGION ($PLACE), server $INSTANCE_TYPE"

# ---- 1. Terraform (in ~/bin, which survives CloudShell restarts) ------------
mkdir -p "$HOME/bin"
export PATH="$HOME/bin:$PATH"
if ! command -v terraform >/dev/null 2>&1; then
  say "Installing Terraform"
  ARCH=amd64
  [ "$(uname -m)" = "aarch64" ] && ARCH=arm64
  TF_VERSION="$(curl -fsSL https://checkpoint-api.hashicorp.com/v1/check/terraform 2>/dev/null \
    | python3 -c 'import json,sys; print(json.load(sys.stdin)["current_version"])' 2>/dev/null || true)"
  TF_VERSION="${TF_VERSION:-$TF_FALLBACK_VERSION}"
  TMP="$(mktemp -d)"
  curl -fsSL -o "$TMP/terraform.zip" \
    "https://releases.hashicorp.com/terraform/${TF_VERSION}/terraform_${TF_VERSION}_linux_${ARCH}.zip"
  python3 -c 'import sys, zipfile; zipfile.ZipFile(sys.argv[1]).extract("terraform", sys.argv[2])' \
    "$TMP/terraform.zip" "$HOME/bin"
  chmod +x "$HOME/bin/terraform"
  rm -rf "$TMP"
fi
terraform version | head -n 1

# ---- 2. Infrastructure code --------------------------------------------------
say "Fetching the Bridgelyn infrastructure code ($BRANCH)"
if [ -d "$WORK/.git" ]; then
  git -C "$WORK" fetch -q origin "$BRANCH"
  git -C "$WORK" checkout -q "$BRANCH"
  git -C "$WORK" reset -q --hard "origin/$BRANCH"
else
  git clone -q --branch "$BRANCH" "$REPO_URL" "$WORK"
fi
cd "$WORK/infra/aws"

# ---- 3. Deploy SSH key -------------------------------------------------------
if [ ! -f "$KEY" ]; then
  say "Creating the deploy SSH key"
  mkdir -p "$HOME/.ssh"
  chmod 700 "$HOME/.ssh"
  ssh-keygen -q -t ed25519 -N "" -C "deploy@bridgelyn" -f "$KEY"
fi
# Encrypted copy in Parameter Store, so the key outlives this CloudShell.
aws ssm put-parameter --region "$REGION" --name /bridgelyn/deploy-ssh-key \
  --type SecureString --overwrite --value "file://$KEY" >/dev/null

# ---- 4. Terraform state bucket ----------------------------------------------
STATE_BUCKET="bridgelyn-tfstate-$ACCOUNT_ID"
if ! aws s3api head-bucket --bucket "$STATE_BUCKET" >/dev/null 2>&1; then
  say "Creating the Terraform state bucket ($STATE_BUCKET)"
  aws s3api create-bucket --bucket "$STATE_BUCKET" --region "$REGION" \
    --create-bucket-configuration "LocationConstraint=$REGION" >/dev/null
  aws s3api put-bucket-versioning --bucket "$STATE_BUCKET" \
    --versioning-configuration Status=Enabled
  aws s3api put-public-access-block --bucket "$STATE_BUCKET" \
    --public-access-block-configuration \
    BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
fi

# ---- 5. Plan, confirm, apply -------------------------------------------------
say "Preparing Terraform"
terraform init -input=false -upgrade -reconfigure \
  -backend-config="bucket=$STATE_BUCKET" \
  -backend-config="key=bridgelyn/aws.tfstate" \
  -backend-config="region=$REGION" >/dev/null

say "Planning"
terraform plan -input=false -out=tfplan \
  -var "region=$REGION" \
  -var "instance_type=$INSTANCE_TYPE" \
  -var "monthly_budget_usd=$BUDGET" \
  -var "ssh_public_key=$(cat "$KEY.pub")" \
  -var "alert_email=$ALERT_EMAIL"

cat <<EOF

  This creates, in $PLACE ($REGION):
    - 1 server: $INSTANCE_TYPE, Ubuntu 24.04, 40 GB encrypted disk
    - a fixed public IP, a private network and a firewall (80/443, SSH by key)
    - 2 private S3 buckets: uploads, and nightly database backups (30 days)
    - daily disk snapshots (last 7 kept), auto-recover and auto-reboot alarms
    - a monthly billing alert (US\$$BUDGET)${ALERT_EMAIL:+ to $ALERT_EMAIL}
  Estimated cost: $COST (on-demand, before taxes).

EOF
read -r -p "Create it now? Type yes: " ANSWER < /dev/tty
[ "$ANSWER" = "yes" ] || die "Stopped. Nothing was created."

terraform apply -input=false tfplan
rm -f tfplan

IP="$(terraform output -raw server_ip)"
INSTANCE="$(terraform output -raw instance_id)"

cat <<EOF

=====================================================================
 Server created: $IP
 It finishes setting itself up in about 5 minutes.
=====================================================================

 1) Cloudflare -> bridgelyn.in -> DNS -> Records
    Add or edit these three A records, Proxy status: DNS only (grey cloud):
        bridgelyn.in    A   $IP
        www             A   $IP
        api             A   $IP

 2) GitHub -> BridgeLyn-V2.0 -> Settings -> Secrets and variables
    -> Actions -> New repository secret
        VM_HOST      $IP
        VM_USER      deploy
        VM_SSH_KEY   the whole private key printed below, BEGIN and END lines included
        GHCR_PAT     a GitHub token with read:packages
                     (github.com/settings/tokens -> Generate new token (classic))

 3) GitHub -> Actions -> Deploy -> Run workflow (branch: main)
    About 15 minutes later: https://bridgelyn.in and https://api.bridgelyn.in/readyz

 Server shell without SSH (from CloudShell):
    aws ssm start-session --region $REGION --target $INSTANCE
 Setup log on the server: /var/log/bridgelyn-setup.log

---------------------------- VM_SSH_KEY ----------------------------
$(cat "$KEY")
--------------------------------------------------------------------
 (Also stored encrypted in Systems Manager > Parameter Store as
  /bridgelyn/deploy-ssh-key. Never share it.)
EOF
