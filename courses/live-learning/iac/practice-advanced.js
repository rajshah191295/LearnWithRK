/* Infrastructure as Code track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (12 stacks, 2 drifted; layers 80 / 120 / 300 / 700 = 1,200 resources at 0.45 s each).
 * People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'drift-import': {
    quiz: [
      { q: 'What does terraform plan -refresh-only show?', o: ['Changes made outside Terraform, without proposing cloud changes', 'Only resources that will be created', 'The plan for the next module upgrade', 'A list of resources not in state'], a: 0,
        why: 'It refreshes real values and reports what changed outside Terraform; applying it only updates state.' },
      { q: 'Someone opened SSH 22 in the console during an incident. Drift is found. What comes first?', o: ['Apply immediately to close it', 'Delete the security group', 'Find out why it happened, then decide to revert or adopt', 'Add ignore_changes for ingress'], a: 2,
        why: 'Drift can be a mistake or an emergency fix. Decide on purpose: revert by applying, or adopt by changing the code in a PR.' },
      { q: 'A nightly job ran plan -detailed-exitcode on 12 stacks. 2 returned exit code 2. What does that mean?', o: ['2 stacks had errors', '2 stacks have changes to apply (drift or unapplied code)', '2 stacks are clean', 'The job ran twice'], a: 1,
        why: 'Exit 0 = no changes, 1 = error, 2 = changes present. So 10 are clean and 2 need attention.' },
      { q: 'After adding an import block and generated config, what should the plan show before you apply?', o: ['Some updates to tidy the resource', 'A replace, to start fresh', 'Nothing at all', 'Only the import, with 0 to add, change or destroy'], a: 3,
        why: 'Import should record reality. Any change means the code does not match the real resource yet.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A hand-made bucket <code>sakura-invoices</code> must come under Terraform. Write the import block and the command that drafts its configuration, and say what you check in the plan.',
      hint: 'An import block needs to and id. One plan flag writes generated configuration to a file.',
      solution: 'import {\n  to = aws_s3_bucket.invoices\n  id = "sakura-invoices"\n}\n\n# terraform plan -generate-config-out=generated.tf\n# Check: "1 to import, 0 to add, 0 to change, 0 to destroy".\n# Tidy generated.tf (remove defaults), plan again, then apply.',
      lang: 'hcl'
    }
  },
  'refactor-lifecycle': {
    quiz: [
      { q: 'You rename resource "aws_s3_bucket" "logs" to "audit_logs" and add nothing else. What does plan show?', o: ['No changes', 'Destroy logs and create audit_logs', 'An in-place rename', 'An error: duplicate bucket'], a: 1,
        why: 'Terraform tracks objects by address. A new address with no history looks like a new resource, and the old one looks removed.' },
      { q: 'What does a moved block do?', o: ['Moves the real resource to another region', 'Copies data between buckets', 'Tells Terraform an object now lives at a new address, so state follows it', 'Moves state to a new backend'], a: 2,
        why: 'moved changes only the address in state. The real resource is untouched, and the plan shows 0 add / 0 destroy.' },
      { q: 'A plan would destroy a resource that has lifecycle { prevent_destroy = true }. What happens?', o: ['The plan fails with an error', 'The resource is destroyed after a warning', 'Terraform skips it silently', 'Terraform asks for a second approval'], a: 0,
        why: 'prevent_destroy turns any planned destroy of that resource into an error, so the change cannot be applied.' },
      { q: 'Which lifecycle setting fits a TLS certificate that must never be missing?', o: ['ignore_changes', 'prevent_destroy', 'depends_on', 'create_before_destroy'], a: 3,
        why: 'create_before_destroy makes the new certificate first and deletes the old one after, so there is no gap.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are moving <code>aws_instance.web</code> into a module call <code>module.web</code> (inside, the resource is <code>aws_instance.this</code>). Write what keeps the server from being replaced.',
      hint: 'A moved block can point into a module address.',
      solution: 'moved {\n  from = aws_instance.web\n  to   = module.web.aws_instance.this\n}\n\n# plan should show: aws_instance.web has moved to\n# module.web.aws_instance.this, and 0 to add, 0 to destroy',
      lang: 'hcl'
    }
  },
  'aws-cdk': {
    quiz: [
      { q: 'What does cdk synth produce?', o: ['A Terraform plan', 'CloudFormation templates', 'A running stack', 'A Docker image'], a: 1,
        why: 'synth runs your program and writes CloudFormation templates into cdk.out. CloudFormation does the deploying.' },
      { q: 'What does bucket.grantWrite(fn) do?', o: ['Makes the bucket public', 'Uploads the function code to the bucket', 'Gives the user who runs cdk deploy write access', 'Adds an IAM policy so the function can write to the bucket'], a: 3,
        why: 'Grant methods write the IAM permissions for you, scoped to that bucket and that function\'s role.' },
      { q: 'Which command is the CDK equivalent of terraform plan?', o: ['cdk diff', 'cdk synth', 'cdk bootstrap', 'cdk ls'], a: 0,
        why: 'cdk diff compares the synthesized template with what is deployed and lists the changes.' },
      { q: 'A CloudFormation stack update fails halfway. What happens by default?', o: ['The stack stays half-updated', 'All resources are deleted', 'CloudFormation rolls back to the last working state', 'CDK retries forever'], a: 2,
        why: 'CloudFormation rolls back failed updates automatically; the stack ends in a rollback-complete state.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add an SQS queue to ShopStack and let the MakeReceipt function send messages to it, with as little IAM code as possible.',
      hint: 'Use the L2 Queue construct and its grant method.',
      solution: "import * as sqs from 'aws-cdk-lib/aws-sqs';\n\n// inside the ShopStack constructor, after fn is created:\nconst queue = new sqs.Queue(this, 'ReceiptEvents', {\n  encryption: sqs.QueueEncryption.SQS_MANAGED,\n});\nqueue.grantSendMessages(fn);\n\n// then: cdk diff ShopStack-dev, review, cdk deploy ShopStack-dev",
      lang: 'typescript'
    }
  },
  'blast-radius': {
    quiz: [
      { q: 'The layers hold 80, 120, 300 and 700 resources. How many resources were in the single state before?', o: ['1,100', '1,200', '700', '1,300'], a: 1,
        why: '80 + 120 + 300 + 700 = 1,200, all refreshed by every plan before the split.' },
      { q: 'At 0.45 s per resource, about how long does an apps-layer plan (700 resources) take?', o: ['9 minutes', '45 seconds', '5 minutes 15 seconds', '2 minutes'], a: 2,
        why: '700 × 0.45 = 315 s = 5 min 15 s, against 1,200 × 0.45 = 540 s = 9 min for the whole estate.' },
      { q: 'How should the apps layer get the subnet ID from the network layer?', o: ['Read a named output with terraform_remote_state', 'Copy the ID into apps code', 'Put both layers back into one state', 'Look it up in the console each time'], a: 0,
        why: 'A small set of outputs is the contract between layers. Pasted IDs break silently.' },
      { q: 'What is the main value of a policy gate such as conftest on the plan JSON?', o: ['It makes plans faster', 'It replaces code review', 'It encrypts the plan file', 'Rules that must never break are checked automatically on every plan'], a: 3,
        why: 'Machines check the hard rules every time, so a tired reviewer cannot approve a database replace or open SSH by mistake.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the outline of a policy (in plain words or Rego) that denies any plan where a resource of type <code>aws_db_instance</code> is deleted or replaced.',
      hint: 'In plan JSON, each entry of resource_changes has a type and change.actions, such as ["delete", "create"].',
      solution: '# Rego (OPA / Conftest), simplified\npackage main\n\ndeny contains msg if {\n  rc := input.resource_changes[_]\n  rc.type == "aws_db_instance"\n  rc.change.actions[_] == "delete"\n  msg := sprintf("%s would be deleted or replaced", [rc.address])\n}',
      lang: 'notes'
    }
  }
});
