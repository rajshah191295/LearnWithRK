/* Infrastructure as Code track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (state v41 → v42 → v43; dev 1 / stg 2 / prod 4 = 7 servers, max 6 per env;
 * 4 module resources × 2 calls = 8 to add). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'remote-state': {
    quiz: [
      { q: 'Aoi is applying when Ben runs terraform apply on the same state. What happens?', o: ['Both applies run and Terraform merges the results', 'Ben gets "Error acquiring the state lock" and must wait', 'Aoi\'s apply is cancelled', 'Ben\'s apply runs against an older state version'], a: 1,
        why: 'The lock lets only one operation write state at a time. Ben sees who holds the lock and tries again later.' },
      { q: 'Why turn on versioning for the state bucket?', o: ['To restore an older state if the current one is damaged', 'To make plans faster', 'Terraform refuses to work without it', 'To keep a copy in another region'], a: 0,
        why: 'Versioning keeps previous state files, so a bad write or deletion can be rolled back.' },
      { q: 'A CI job crashed and left a lock behind. What should you do before terraform force-unlock?', o: ['Delete the state file and re-import', 'Nothing, force-unlock is always safe', 'Run apply with -lock=false', 'Check the lock info and confirm that no run is still active'], a: 3,
        why: 'Unlocking while a run is still writing can corrupt state. Check who and what holds the lock first.' },
      { q: 'After Aoi\'s apply (state v42) Ben applies his change. Which state version does his apply produce?', o: ['v42', 'v41', 'v43', 'v44'], a: 2,
        why: 'Each successful write adds a version: v41 → v42 (Aoi) → v43 (Ben). Ben must plan on v42 so he includes Aoi\'s change.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team stores state locally. Write a backend block for an S3 bucket <code>sakura-tfstate</code> in Tokyo with key <code>app/prod/terraform.tfstate</code>, encryption and locking, plus the command that moves the existing state.',
      hint: 'You need bucket, key, region, encrypt and the locking option, then an init with a migration flag.',
      solution: 'terraform {\n  backend "s3" {\n    bucket       = "sakura-tfstate"\n    key          = "app/prod/terraform.tfstate"\n    region       = "ap-northeast-1"\n    encrypt      = true\n    use_lockfile = true\n  }\n}\n\n# then: terraform init -migrate-state',
      lang: 'hcl'
    }
  },
  'variables-envs': {
    quiz: [
      { q: 'dev runs 1 server, stg 2 and prod 4 from the same code. How many web servers is that in total?', o: ['4', '6', '8', '7'], a: 3,
        why: '1 + 2 + 4 = 7. One code base, three sets of inputs.' },
      { q: 'Someone runs plan with -var instance_count=9 and the validation allows at most 6. What happens?', o: ['The plan stops with the validation error message', 'Terraform creates 6 servers', 'Terraform creates 9 servers and warns', 'The default value of 1 is used'], a: 0,
        why: 'Validation runs before planning. The value is rejected with the error_message you wrote.' },
      { q: 'What is the main job of a locals block?', o: ['To store secrets safely', 'To name a value once and reuse it inside the module', 'To read values from another state', 'To set values from the command line'], a: 1,
        why: 'Locals are named expressions, like local.name and local.tags, so you do not repeat them.' },
      { q: 'A database password is passed as a variable marked sensitive = true. Where can the value still be found?', o: ['Nowhere, it is erased after apply', 'Only in the plan output', 'In the state file', 'In the .terraform folder'], a: 2,
        why: 'sensitive hides the value in output, but state still stores it. Protect state, and prefer a secret manager.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add a variable <code>env</code> that only accepts "dev", "stg" or "prod", and a local <code>is_prod</code> that is true only for prod. Use it to set <code>deletion_protection</code> on a database.',
      hint: 'Use a validation with contains(), and a comparison in locals.',
      solution: 'variable "env" {\n  type = string\n  validation {\n    condition     = contains(["dev", "stg", "prod"], var.env)\n    error_message = "env must be dev, stg or prod."\n  }\n}\n\nlocals {\n  is_prod = var.env == "prod"\n}\n\nresource "aws_db_instance" "main" {\n  # ... engine, size, credentials ...\n  deletion_protection = local.is_prod\n}',
      lang: 'hcl'
    }
  },
  'modules': {
    quiz: [
      { q: 'The web-service module creates 4 resources. It is called twice. What does the first plan show?', o: ['4 to add', '8 to add', '2 to add', '6 to add'], a: 1,
        why: 'Each module call creates its own copy: 4 × 2 = 8 resources.' },
      { q: 'What does version = "~> 5.0" allow for a registry module?', o: ['Exactly 5.0', 'Any version', 'Any 5.x version, but not 6.0', 'Only versions below 5.0'], a: 2,
        why: '~> 5.0 means at least 5.0 and less than 6.0, so minor updates come in but the next major version does not.' },
      { q: 'How should a caller read a value from inside a module?', o: ['Through an output, e.g. module.shop_api.url', 'Directly, e.g. module.shop_api.aws_lb.main.dns_name', 'From the module\'s state file', 'By copying the value into a variable by hand'], a: 0,
        why: 'Outputs are the module\'s public interface; its resources stay private, so the module can change inside without breaking callers.' },
      { q: 'Version 2.0.0 of a module renames an input. What is the safest rollout?', o: ['Upgrade every caller in one PR', 'Remove the version pin so everyone gets it', 'Fork the module for each team', 'Upgrade one caller, read its plan, then move to the next'], a: 3,
        why: 'Breaking changes are rolled out one caller at a time, with a reviewed plan each time, and the old version stays available.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add a third caller, <code>coupon_api</code>, of the web-service module at tag v1.4.0 with 3 servers, and an output for its URL. How many resources does the plan add?',
      hint: 'Copy the shape of the other module blocks; the module creates the same 4 resources every time.',
      solution: 'module "coupon_api" {\n  source         = "git::https://git.example.com/platform/tf-modules.git//web-service?ref=v1.4.0"\n  name           = "coupon-api"\n  instance_count = 3\n}\n\noutput "coupon_api_url" {\n  value = module.coupon_api.url\n}\n\n# plan: 4 to add (one more copy of the module\'s 4 resources)',
      lang: 'hcl'
    }
  },
  'iac-pipeline': {
    quiz: [
      { q: 'Why do fmt and validate run before plan in the pipeline?', o: ['Plan needs their output files', 'They are cheap, need no cloud access and fail fast', 'They lock the state', 'They are required by GitHub'], a: 1,
        why: 'Cheap checks first: style and syntax errors are found in seconds, before spending time and credentials on a plan.' },
      { q: 'What does OIDC give the CI job?', o: ['A permanent access key stored in the repository', 'Admin rights in every account', 'Short-lived cloud credentials for this run, with no stored keys', 'A copy of the state file'], a: 2,
        why: 'The job proves who it is with a signed token and receives temporary credentials; there is nothing long-lived to leak.' },
      { q: 'Why does the plan job on pull requests use a read-only role?', o: ['Because a PR branch is untrusted and must not be able to change infrastructure', 'Read-only roles are faster', 'Terraform plan fails with write permissions', 'To save money'], a: 0,
        why: 'Anyone can open a PR. With a read-only role, even a malicious change cannot touch infrastructure until it is reviewed and merged.' },
      { q: 'Where should production apply run?', o: ['On the laptop of the most senior engineer', 'In any job, on any branch', 'Wherever the plan ran', 'In CI, from main, after review and approval'], a: 3,
        why: 'Applying from the pipeline makes every change reviewed, logged and repeatable, and laptops never need production write access.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your pipeline applies on every push to any branch with an admin key stored as a secret. List the changes you would make, in order of importance.',
      hint: 'Think about which branch, which credentials, which permissions and which human step.',
      solution: '# 1. Apply only on main, after a reviewed and merged PR\n# 2. Replace the stored admin key with OIDC (short-lived credentials)\n# 3. Two roles: tf-plan (read-only, PRs) and tf-apply (write, main only)\n# 4. Required approval on the production environment\n# 5. Post the plan on every PR; apply the saved plan file\n# 6. Add fmt, validate, tflint and a security scan before plan',
      lang: 'yaml'
    }
  }
});
