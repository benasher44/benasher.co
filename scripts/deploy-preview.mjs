#!/usr/bin/env node
// Per-PR preview deploys for benasher.co.
//
//   node scripts/deploy-preview.mjs deploy   (PR opened/updated: deploy a Worker)
//   node scripts/deploy-preview.mjs remove   (PR closed/merged: delete it)
//
// Each PR gets its own Worker, `benasher-co-pr-<N>`, deployed with the same
// wrangler.jsonc as production so routing (auto-trailing-slash, the 404 page)
// behaves identically to the live site. It serves at
// https://benasher-co-pr-<N>.benasher44.workers.dev/ and is deleted when the PR
// closes, so the account does not accumulate scripts.
//
// This replaced an S3 prefix (pr-<N>/ in benasher-co-previews) served through a
// CloudFront distribution at pr-<N>.previews.benasher.co. Workers has no
// equivalent of a wildcard custom domain for preview versions, so previews now
// live on workers.dev and the previews distribution, bucket and wildcard cert
// are all retired.
//
// In a PR context (PR_NUMBER + GH_TOKEN + GITHUB_REPOSITORY, set by pr.yml) the
// preview comment on the PR is upserted after every deploy/remove.
//
// Env: PR_NUMBER (required), CLOUDFLARE_API_TOKEN + CLOUDFLARE_ACCOUNT_ID.

import { spawnSync } from "node:child_process";
import { upsertComment } from "./lib/gh-comment.mjs";

const ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID ?? "0a3d98335794b0a7e723fbaee29bf39d";
const PR_NUMBER = Number(process.env.PR_NUMBER);
const COMMAND = process.argv[2];

const COMMENT_HEADER = "## ⚡ Preview deploy";

function workerName() {
  return `benasher-co-pr-${PR_NUMBER}`;
}

function previewUrl() {
  return `https://${workerName()}.benasher44.workers.dev/`;
}

function validateArgs() {
  if (COMMAND !== "deploy" && COMMAND !== "remove") {
    console.error("usage: node scripts/deploy-preview.mjs deploy|remove");
    process.exit(2);
  }
  if (!Number.isInteger(PR_NUMBER) || PR_NUMBER <= 0) {
    console.error("PR_NUMBER env must be a positive integer");
    process.exit(2);
  }
}

function requireToken() {
  if (!process.env.CLOUDFLARE_API_TOKEN) {
    // Fork PRs get no secrets. Skip rather than fail: there is nothing to
    // deploy with, and a red check would be noise on a legitimate PR.
    console.log("CLOUDFLARE_API_TOKEN is not set — skipping the preview deploy.");
    process.exit(0);
  }
}

function deploy() {
  // Same config as production, different Worker name: previews must exercise
  // the real routing rules, not a simplified copy of them.
  const result = spawnSync(
    "corepack",
    ["yarn", "wrangler", "deploy", "--config", "wrangler.jsonc", "--name", workerName()],
    { stdio: "inherit", env: process.env },
  );
  if (result.status !== 0) {
    throw new Error(`wrangler deploy exited ${result.status}`);
  }

  // COMMIT_SHA: pr.yml passes the PR head sha (GITHUB_SHA is the merge ref in
  // PR runs); falls back to GITHUB_SHA for local runs
  const sha = process.env.COMMIT_SHA || process.env.GITHUB_SHA;
  const shaLine = sha ? ` (\`${sha.slice(0, 7)}\`)` : "";
  upsertComment({
    header: COMMENT_HEADER,
    label: "preview",
    body: [
      COMMENT_HEADER,
      "",
      `🔍 Live preview: ${previewUrl()}${shaLine}`,
      "",
      "Rebuilt on every push to this PR. Removed automatically when the PR closes or merges.",
    ].join("\n"),
  });
  console.log(`preview deployed: ${previewUrl()}`);
}

async function remove() {
  requireToken();
  // The API, not `wrangler delete`: wrangler asks for confirmation on a TTY
  // that CI does not have.
  const res = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/workers/scripts/${workerName()}?force=true`,
    {
      method: "DELETE",
      headers: { Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}` },
    },
  );
  if (res.status === 404) {
    console.log(`nothing to remove: ${workerName()} does not exist`);
  } else if (!res.ok) {
    throw new Error(`delete ${workerName()} failed: ${res.status} ${await res.text()}`);
  } else {
    console.log(`preview removed: ${workerName()}`);
  }

  upsertComment({
    header: COMMENT_HEADER,
    label: "preview",
    body: [COMMENT_HEADER, "", "🧹 Preview removed — this PR was closed or merged."].join("\n"),
  });
}

validateArgs();
if (COMMAND === "deploy") requireToken();

try {
  if (COMMAND === "deploy") deploy();
  else await remove();
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
