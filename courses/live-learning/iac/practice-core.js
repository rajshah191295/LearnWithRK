/* Infrastructure as Code track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (3 environments × 40 min vs 4 min; /16 = 65,536 and /24 = 256 addresses, 251 usable;
 * plan 2 add / 1 change / 2 destroy). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'why-iac': {
    quiz: [
      { q: 'Hoshi Mart built dev, stg and prod by hand, and stg ended up with SSH open. What is the root problem?', o: ['The cloud console is unreliable', 'SSH should never be used', 'Each environment was a separate manual copy with no single source of truth', 'Staging should not exist'], a: 2,
        why: 'Manual copies drift apart, and nothing says which one is right. A single file in Git, applied by a tool, removes the differences.' },
      { q: 'Building each environment takes 40 minutes by hand and 4 minutes with code. How long do 3 environments take with code?', o: ['12 minutes', '4 minutes', '40 minutes', '120 minutes'], a: 0,
        why: '3 × 4 = 12 minutes, against 3 × 40 = 120 by hand. The bigger win is that all three come out identical.' },
      { q: 'What does "declarative" mean for Terraform code?', o: ['Each step is listed in order', 'The code only declares variables', 'Changes are made in the console and then declared', 'You describe the end state; the tool works out the steps'], a: 3,
        why: 'You write what should exist. Terraform compares it with what does exist and decides what to create, change or delete.' },
      { q: 'Which is the best reason to make infrastructure changes through pull requests?', o: ['It is required by every cloud provider', 'A teammate reviews a small diff before anything changes, and history is kept', 'Pull requests make applies run faster', 'It removes the need for a state file'], a: 1,
        why: 'Review catches mistakes before they reach the cloud, and Git keeps who changed what and why.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team still creates an S3 bucket for every new project by clicking in the console. Write the Terraform for one bucket whose name uses a variable <code>project</code>, so every project gets the same setup.',
      hint: 'Declare a variable, then use it inside the bucket name with "${var.project}".',
      solution: 'variable "project" {\n  type = string\n}\n\nresource "aws_s3_bucket" "data" {\n  bucket = "hoshi-${var.project}-data"\n}\n\n# terraform apply -var project=points',
      lang: 'hcl'
    }
  },
  'hcl-graph': {
    quiz: [
      { q: 'What is the address of: resource "aws_subnet" "app" { ... }?', o: ['app.aws_subnet', 'aws_subnet.app', 'subnet/app', 'resource.app'], a: 1,
        why: 'An address is TYPE.NAME. Other blocks reference it as aws_subnet.app, and attributes as aws_subnet.app.id.' },
      { q: 'How many addresses does a /24 subnet have, and how many can you use in AWS?', o: ['254 and 254', '65,536 and 65,531', '256 and 256', '256 and 251'], a: 3,
        why: 'A /24 has 2^8 = 256 addresses. AWS reserves 5 in every subnet, which leaves 251.' },
      { q: 'The server references both the subnet and the security group. When is it created?', o: ['After both of them exist', 'First, because it is the most important', 'In the order the blocks appear in the file', 'At the same time as the VPC'], a: 0,
        why: 'References create dependencies. The server waits for both; the subnet and security group can be created in parallel after the VPC.' },
      { q: 'Why is subnet_id = aws_subnet.app.id better than subnet_id = "subnet-0a12"?', o: ['It is shorter', 'Hard-coded IDs are not allowed in HCL', 'It sets the order and works in any account or region', 'It makes the subnet bigger'], a: 2,
        why: 'A reference tells Terraform about the dependency and always points at the right object; a pasted ID breaks in a new environment.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add a second subnet <code>db</code> (10.0.2.0/24) to the VPC from the lesson, and an output that prints both subnet IDs. Which waves will Terraform create things in?',
      hint: 'The new subnet references the VPC just like the app subnet does.',
      solution: 'resource "aws_subnet" "db" {\n  vpc_id     = aws_vpc.main.id\n  cidr_block = "10.0.2.0/24"\n}\n\noutput "subnet_ids" {\n  value = [aws_subnet.app.id, aws_subnet.db.id]\n}\n\n# wave 1: VPC\n# wave 2: app subnet, db subnet, security group (parallel)\n# wave 3: instance',
      lang: 'hcl'
    }
  },
  'plan-apply': {
    quiz: [
      { q: 'What does terraform plan change in your cloud account?', o: ['Only resources marked +', 'Nothing: it only reports differences', 'Only the state file in the cloud', 'Everything, but in a dry-run region'], a: 1,
        why: 'Plan reads the code, the state and the real resources and prints the differences. Apply is the command that changes things.' },
      { q: 'A plan has 1 create, 1 update in place, 1 replace and 1 destroy. What does the summary line say?', o: ['2 to add, 1 to change, 2 to destroy', '1 to add, 2 to change, 1 to destroy', '1 to add, 1 to change, 1 to destroy', '2 to add, 2 to change, 2 to destroy'], a: 0,
        why: 'A replace is counted twice: once as add and once as destroy. So 1 + 1 add, 1 change, 1 + 1 destroy.' },
      { q: 'Which symbol should make you stop and think hardest when it appears next to a database?', o: ['+', '~', '<= (read)', '-/+'], a: 3,
        why: '-/+ means the database will be destroyed and recreated: without a plan for the data, that is data loss.' },
      { q: 'Why use terraform plan -out=tfplan and then terraform apply tfplan?', o: ['It is faster', 'It skips the state lock', 'Apply runs exactly the plan that was reviewed', 'It hides sensitive values'], a: 2,
        why: 'A saved plan cannot pick up changes that appeared after the review. Without it, apply makes a new plan.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A teammate\'s plan ends with <code>Plan: 3 to add, 1 to change, 2 to destroy.</code> and one line is <code>-/+ aws_db_instance.orders</code>. Write the review comment you would leave, and the commands you would ask them to run.',
      hint: 'Work out how many of the adds and destroys come from the replace. Ask why the database must be replaced.',
      solution: '# Review comment\n# The -/+ on aws_db_instance.orders counts as 1 add + 1 destroy,\n# so the real plan is: 2 creates, 1 update, 1 other destroy, 1 DB replace.\n# Replacing orders = new empty database. Which attribute forces it?\n# Please do not apply until we have a data plan (snapshot/restore).\n\nterraform plan -out=tfplan\nterraform show tfplan | grep -B2 -A8 "aws_db_instance.orders"',
      lang: 'shell'
    }
  },
  'state-basics': {
    quiz: [
      { q: 'What does the state file mainly store?', o: ['Your Terraform code', 'Provider plugins', 'The plan history', 'The mapping from each resource address to its real ID and attributes'], a: 3,
        why: 'State links aws_instance.web to i-07f3 and records its attributes, so Terraform knows what it manages.' },
      { q: 'The state file is lost but the resources still run. What will the next plan propose?', o: ['Nothing, it refreshes from the cloud', 'Creating every resource again', 'Destroying everything', 'Importing everything automatically'], a: 1,
        why: 'Without state, Terraform does not know these resources belong to it, so it plans to create them all again.' },
      { q: 'Why should terraform.tfstate never be committed to Git?', o: ['It may contain secrets in plain text, and copies get out of date', 'Git cannot store JSON', 'It is too large for any Git server', 'Terraform deletes it after every apply'], a: 0,
        why: 'Attributes such as passwords can be stored in state. Copies in Git also conflict when two people apply.' },
      { q: 'Which command lets you see the addresses in state without changing anything?', o: ['terraform state rm', 'terraform apply -refresh-only', 'terraform state list', 'terraform state mv'], a: 2,
        why: 'state list and state show only read. rm and mv change state, and apply -refresh-only writes refreshed values.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A new teammate asks "what is Terraform managing in this folder, and what is the real ID of the web server?" Write the commands, and one rule about state you would tell them on day one.',
      hint: 'Two read-only state commands are enough.',
      solution: 'terraform state list\n# aws_instance.web\n# aws_vpc.main\n\nterraform state show aws_instance.web\n# id = "i-07f3" ...\n\n# Day-one rule: never edit or commit terraform.tfstate;\n# it can hold secrets, and it lives in the remote backend.',
      lang: 'shell'
    }
  }
});
