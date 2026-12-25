/* Infrastructure as Code track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (DR 12 + 35 + 95 + 20 + 5 = 167 min vs RTO 240; 4 + 3 × 2 = 10 accounts;
 * 340 resources at 60 a week = 6 weeks). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'dr-osaka': {
    quiz: [
      { q: 'The first Osaka drill apply fails on an AMI ID that works in Tokyo. Why?', o: ['Osaka does not support EC2', 'AMI IDs are different in each region', 'The Terraform version is too old', 'The state file is in Tokyo'], a: 1,
        why: 'AMIs are regional resources with regional IDs. Look them up with a data source (by name or tag) instead of hard-coding them.' },
      { q: 'What does Terraform NOT bring back when you rebuild in a new region?', o: ['Security groups', 'Subnets', 'The data inside your databases', 'IAM roles'], a: 2,
        why: 'Terraform recreates infrastructure. Data must come from replication or cross-region backups, and that is usually the slowest step.' },
      { q: 'The timed drill took 12 + 35 + 95 + 20 + 5 minutes against an RTO of 240. What is the result?', o: ['167 minutes: inside the target', '240 minutes: exactly on target', '187 minutes: inside the target', '267 minutes: over the target'], a: 0,
        why: '12 + 35 + 95 + 20 + 5 = 167, which is 73 minutes inside the 240-minute target.' },
      { q: 'Which step should the team improve first after this drill?', o: ['DNS switch (5 min)', 'Network (12 min)', 'Apps (20 min)', 'Data restore (95 min)'], a: 3,
        why: 'The data restore is 95 of 167 minutes, about 57%. Improving the biggest part gives the biggest gain.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your module creates a bucket named <code>"hoshi-receipts"</code> and uses <code>ami = "ami-0abc1234"</code>. Rewrite both lines so the module can be applied in Tokyo and Osaka.',
      hint: 'Put the region in the bucket name, and find the image with a data source.',
      solution: 'variable "region" { type = string }\n\ndata "aws_ami" "web" {\n  most_recent = true\n  owners      = ["self"]\n  filter {\n    name   = "name"\n    values = ["hoshi-web-*"]\n  }\n}\n\nresource "aws_s3_bucket" "receipts" {\n  bucket = "hoshi-receipts-${var.region}"\n}\n\n# in the instance: ami = data.aws_ami.web.id',
      lang: 'hcl'
    }
  },
  'jp-client': {
    quiz: [
      { q: 'Kaede Retail has 4 shared accounts and 3 systems, each in stg and prod. How many accounts is that?', o: ['7', '9', '10', '12'], a: 2,
        why: '4 + 3 × 2 = 10. Each new system adds two account module calls.' },
      { q: 'The client requires a parameter sheet listing every setting. What is the best approach?', o: ['Generate it from Terraform state or code after each change', 'Type it in Excel at the end of the project', 'Refuse, because the code is the documentation', 'Take console screenshots'], a: 0,
        why: 'A generated sheet always matches what is deployed and is cheap to refresh; a hand-typed one goes stale.' },
      { q: 'How does IaC fit a formal change request process?', o: ['It replaces the process', 'It is used only after the process is removed', 'Changes are applied first and recorded later', 'The PR link and plan output become the evidence, and apply runs after approval'], a: 3,
        why: 'Keep the client\'s process and feed it better evidence. The pipeline applies only after the recorded approvals.' },
      { q: 'A retail client has a year-end change freeze. Which plan respects it?', o: ['Apply small changes during the freeze, since they are low risk', 'Schedule production changes before or after, and block prod applies in the pipeline during the freeze', 'Ignore it for infrastructure, which customers do not see', 'Apply only from laptops during the freeze'], a: 1,
        why: 'Freezes protect the busiest season. Plan around them, and let the pipeline enforce the dates.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a short checklist (5–7 items) for the handover of the landing zone to Kaede Retail\'s own team.',
      hint: 'Think about code, documents, access, operations and ownership.',
      solution: '- Repository access and branch protection handed over\n- README: layout, environments, how to run plan and apply\n- Module docs: inputs, outputs, versions, changelog\n- Runbook: pipeline, approvals, restore state, break-glass access\n- Generated parameter sheet and architecture diagram\n- State owners: one team per state, backend and access listed\n- Open issues and next steps, agreed with the client',
      lang: 'notes'
    }
  },
  'clickops-migration': {
    quiz: [
      { q: 'Sakura Logistics has 340 hand-made resources and imports about 60 a week. How many weeks does it plan?', o: ['5', '6', '7', '4'], a: 1,
        why: '340 ÷ 60 = 5.67, so 6 weeks (the last week is shorter).' },
      { q: 'Which groups should be imported first?', o: ['The smallest groups, for quick wins', 'Storage, because it is cheapest', 'High-risk groups: network, IAM and databases', 'Compute, because it is the largest'], a: 2,
        why: 'Import where surprises hurt most first, so the riskiest resources come under review soonest.' },
      { q: 'A batch\'s plan shows "40 to import, 3 to change". What should you do?', o: ['Fix the code until the plan shows 0 to change, then apply', 'Apply: the changes are small', 'Skip those 3 resources forever', 'Delete and recreate them'], a: 0,
        why: 'Import should record reality. Changes mean the code differs from production; applying could break something.' },
      { q: 'After 100% of resources are in Terraform, what stops drift from coming back?', o: ['Nothing is needed', 'A monthly reminder email', 'Running plan once a year', 'Read-only console access, changes only via the pipeline, and a break-glass role with alerts'], a: 3,
        why: 'If people can still change things by hand, they will. Close the side door and keep a logged emergency path.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> High-risk groups are 40 network, 70 IAM and 30 database resources out of 340. What percentage is managed after they are imported, and what do you report to management?',
      hint: 'Add the three groups, divide by the total and round.',
      solution: '# 40 + 70 + 30 = 140 of 340 resources\n# 140 / 340 = 0.41 -> 41% managed\n#\n# Report: "Week 3: all high-risk resources (network, IAM, databases)\n# are in Terraform with zero-change plans: 41% coverage.\n# Compute and storage next; 100% expected in week 6,\n# then console access becomes read-only."',
      lang: 'notes'
    }
  }
});
