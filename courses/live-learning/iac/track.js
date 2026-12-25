/* Infrastructure as Code track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Everyday commands',
      rows: [
        ['terraform init', 'Download providers and modules, connect the backend'],
        ['terraform fmt -check / validate', 'Style and syntax checks, no cloud calls'],
        ['terraform plan -out=tfplan', 'Show and save the changes; nothing changes yet'],
        ['terraform apply tfplan', 'Apply exactly the saved, reviewed plan'],
        ['terraform state list / show', 'Look inside state (read-only)'],
        ['terraform plan -refresh-only', 'Show drift: changes made outside Terraform'],
        ['terraform plan -detailed-exitcode', 'Exit 0 = no changes, 1 = error, 2 = changes']
      ]
    },
    {
      h: 'Reading a plan',
      rows: [
        ['+', 'Create'],
        ['~', 'Update in place'],
        ['-/+', 'Replace: destroy, then create (counted as 1 add + 1 destroy)'],
        ['-', 'Destroy'],
        ['forces replacement', 'The attribute that makes a resource be replaced'],
        ['Plan: X to add, Y to change, Z to destroy', 'Check the counts match what you expect']
      ]
    },
    {
      h: 'HCL building blocks',
      rows: [
        ['resource "TYPE" "NAME"', 'Something Terraform creates and manages; address TYPE.NAME'],
        ['data "TYPE" "NAME"', 'Reads something that already exists'],
        ['variable / locals / output', 'Inputs / named values / results'],
        ['module "NAME" { source = ... }', 'Call reusable code; pin version or ref'],
        ['count / for_each', 'Several copies from a number or a map'],
        ['~> 5.0', 'Version constraint: at least 5.0, below 6.0']
      ]
    },
    {
      h: 'State and teams',
      rows: [
        ['Remote backend', 'One shared state: S3, Azure Storage, GCS, HCP Terraform'],
        ['Locking', 'One writer at a time (S3 use_lockfile, Terraform 1.11+)'],
        ['Versioning + encryption', 'Restore old state; protect secrets stored in state'],
        ['force-unlock', 'Only after confirming no run is active'],
        ['Layers', 'Separate states for network, data, platform, apps'],
        ['terraform_remote_state', 'Read another layer\'s outputs']
      ]
    },
    {
      h: 'Safe changes',
      rows: [
        ['moved { from, to }', 'Rename or move an address without destroy/create'],
        ['import { to, id }', 'Bring an existing resource under management (1.5+)'],
        ['removed { from }', 'Stop managing without destroying (1.7+)'],
        ['prevent_destroy', 'Plan fails if the resource would be destroyed'],
        ['create_before_destroy', 'New copy first, then delete old'],
        ['Policy as code', 'OPA/Conftest, Sentinel, Checkov on the plan JSON']
      ]
    },
    {
      h: 'AWS CDK',
      rows: [
        ['cdk bootstrap', 'Prepare an account and region once'],
        ['cdk synth', 'Program → CloudFormation template'],
        ['cdk diff', 'Compare with the deployed stack (like plan)'],
        ['cdk deploy', 'CloudFormation creates or updates the stack; rolls back on failure'],
        ['L1 / L2 / L3', 'Raw CloudFormation / curated constructs / patterns']
      ]
    }
  ],
  project: {
    title: 'A Reviewed, Two-Environment Static Site Stack',
    intro: 'Build a small but production-shaped Terraform project for Hoshi Mart\'s campaign site: one module, two environments with their own state, a pipeline that plans on pull requests, and guardrails. You can run it against a sandbox AWS account, or stop at <code>terraform validate</code> and <code>plan</code> if you have no account.',
    steps: [
      '<b>Module.</b> Write <code>modules/site</code>: an S3 bucket (name includes env and region), public access blocked, versioning on, and an output <code>bucket_name</code>.',
      '<b>Environments.</b> Create <code>envs/dev</code> and <code>envs/prod</code>, each calling the module with its own inputs and its own backend key.',
      '<b>Variables.</b> Add an <code>env</code> variable with a validation that allows only dev or prod, and common tags in <code>locals</code>.',
      '<b>Guardrails.</b> Add <code>lifecycle { prevent_destroy = true }</code> to the bucket. Lifecycle values must be literal (no variables), so it protects both environments; to empty dev, remove the guard in a reviewed PR first.',
      '<b>Plan and read.</b> Run init, fmt, validate and plan for dev. Write down the summary line and check it matches what you expect.',
      '<b>Refactor safely.</b> Rename the bucket resource inside the module and add a <code>moved</code> block, then confirm the plan shows 0 to add and 0 to destroy.',
      '<b>Pipeline.</b> Write a CI workflow that runs fmt, validate and plan on pull requests with a read-only role, and applies on main after approval.'
    ],
    starter: [
      '# modules/site/main.tf',
      'variable "env" {',
      '  type = string',
      '  validation {',
      '    condition     = contains(["dev", "prod"], var.env)',
      '    error_message = "env must be dev or prod."',
      '  }',
      '}',
      'variable "region" { type = string }',
      '',
      'locals {',
      '  tags = { Env = var.env, Owner = "web-team" }',
      '}',
      '',
      'resource "aws_s3_bucket" "site" {',
      '  bucket = "hoshi-campaign-${var.env}-${var.region}"',
      '  tags   = local.tags',
      '}',
      '',
      '# TODO: public access block, versioning, output "bucket_name"',
      '',
      '# envs/dev/main.tf',
      '# module "site" {',
      '#   source = "../../modules/site"',
      '#   env    = "dev"',
      '#   region = "ap-northeast-1"',
      '# }'
    ].join('\n'),
    lang: 'hcl',
    done: [
      'terraform fmt -check and terraform validate pass in both environments',
      'dev and prod use different backend keys (separate state)',
      'The first dev plan shows only creates and the counts you expected',
      'env = "test" is rejected by the validation',
      'After the rename, the plan shows the move and 0 to add, 0 to destroy',
      'The CI workflow plans on pull requests and applies only on main after approval'
    ],
    stretch: [
      'Add a CloudFront distribution in front of the bucket and an output for its domain name.',
      'Add a policy check (Conftest or Checkov) that fails if a bucket allows public access.',
      'Rebuild the same stack in AWS CDK (TypeScript) and compare cdk diff with terraform plan.',
      'Schedule a nightly plan -detailed-exitcode job that reports drift.'
    ]
  }
};
