/* Domain 3: Deployment (24%). All explanations, scenarios and questions are our own writing (CONTRIBUTING.md).
   Content blocks: p, h, ul, ol, table, callout, scenario. **bold** works inside text. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d3"] = {
  "id": "d3",
  "number": 3,
  "title": "Deployment",
  "weight": 24,
  "summary": "This domain checks that you can take code from a laptop to production on AWS safely and repeatably. You package applications with AWS SAM, CloudFormation and container images, keep configuration out of the code, and test in development stages before release. You then automate releases with CodePipeline, CodeBuild and CodeDeploy, and pick the right deployment strategy (rolling, immutable, blue/green, canary, linear) for Lambda, EC2, ECS and Elastic Beanstalk. Most questions describe a release goal such as zero downtime, fast rollback or limited blast radius and ask which setting or service delivers it.",
  "objectives": [
    "Write and deploy AWS SAM and CloudFormation templates using parameters, intrinsic functions, outputs and change sets.",
    "Choose between a .zip package, a Lambda layer and a container image in Amazon ECR for an application and its dependencies.",
    "Keep configuration and feature flags outside the code with environment variables, Parameter Store and AWS AppConfig.",
    "Test serverless code locally with the SAM CLI and in dev stages with Lambda versions, aliases and stage variables.",
    "Pick a deployment strategy (all at once, rolling, immutable, blue/green, canary, linear) that meets downtime and rollback goals.",
    "Shift Lambda traffic gradually with CodeDeploy and SAM DeploymentPreference, with hooks and alarm-based rollback.",
    "Build a CI/CD pipeline with CodePipeline, a CodeBuild buildspec.yml and a CodeDeploy appspec.yml.",
    "Deploy and update Elastic Beanstalk and Amazon ECS applications with the right deployment policy."
  ],
  "tasks": [
    {
      "id": "3.1",
      "title": "Prepare application artifacts to be deployed to AWS",
      "lessons": [
        {
          "id": "3.1.1",
          "skill": "Package and deploy applications as infrastructure as code with AWS SAM, CloudFormation and container images.",
          "title": "Packaging with AWS SAM and CloudFormation",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "On AWS, an application release is more than code: it is code plus the resources it needs (functions, tables, queues, APIs, roles). **AWS CloudFormation** describes all of these in a template and creates them as one **stack**. **AWS SAM** (Serverless Application Model) is a shorter way to write serverless templates: the line **Transform: AWS::Serverless-2016-10-31** tells CloudFormation to expand SAM resources into plain CloudFormation resources during deployment." },
            { "type": "h", "text": "Template sections you must recognize" },
            { "type": "table", "headers": ["Section or feature", "What it does", "Example use"], "rows": [
              ["Parameters", "Values supplied at deploy time", "Stage name, memory size, instance type"],
              ["Mappings", "Fixed lookup tables read with !FindInMap", "AMI ID per Region"],
              ["Conditions", "Create resources only when a test is true", "Create an alarm only in prod"],
              ["Resources", "The only required section: what to build", "AWS::Serverless::Function, AWS::DynamoDB::Table"],
              ["Outputs", "Values shown after deployment; can be exported", "API URL, table name"],
              ["!Ref / !GetAtt / !Sub", "Reference a resource, read one of its attributes, build a string", "!GetAtt MyQueue.Arn"],
              ["Export + !ImportValue", "Share an output with another stack in the same account and Region", "Network stack exports a VPC ID"]
            ] },
            { "type": "h", "text": "SAM resources and commands" },
            { "type": "ul", "items": [
              "**AWS::Serverless::Function** (code, handler, runtime, events, policies), **AWS::Serverless::Api** and **AWS::Serverless::HttpApi**, **AWS::Serverless::SimpleTable** (a DynamoDB table with a single primary key).",
              "**sam build** installs dependencies and prepares artifacts; **sam deploy** uploads them to S3 or ECR and creates or updates the stack (sam package is the older separate upload step).",
              "**sam deploy --guided** asks for settings once and saves them in samconfig.toml for repeat deployments.",
              "**Change sets** preview what an update will add, modify or replace before you run it; use them for risky production updates.",
              "**Nested stacks** (AWS::CloudFormation::Stack) reuse common templates; exports link independent stacks. A stack whose export is imported elsewhere cannot remove that export until the import is gone."
            ] },
            { "type": "table", "headers": ["Format", "Limits", "Choose it when"], "rows": [
              [".zip archive (direct upload or from S3)", "50 MB zipped for direct upload; 250 MB unzipped including layers", "Typical functions on a managed runtime"],
              ["Lambda layers", "Up to 5 layers per function; counted in the 250 MB unzipped limit", "Share libraries or a runtime across many functions"],
              ["Container image in Amazon ECR", "Up to 10 GB image", "Large dependencies (ML libraries) or teams standardized on Docker tooling"]
            ] },
            { "type": "callout", "kind": "note", "title": "AWS CDK", "text": "The **AWS CDK** lets you define infrastructure in TypeScript, Python, Java and other languages. **cdk synth** turns the code into a CloudFormation template, and **cdk deploy** deploys it, so CDK apps still run as CloudFormation stacks." },
            { "type": "scenario", "situation": "A team keeps a shared networking stack and several application stacks. The application stacks hard-code the VPC and subnet IDs, which broke when the network was rebuilt.", "question": "How should they link the stacks?", "answer": "Add **Outputs with Export names** for the VPC and subnet IDs in the networking stack and read them with **!ImportValue** in the application stacks. CloudFormation then tracks the dependency and blocks deleting the export while it is still used." }
          ],
          "keyTerms": [
            { "term": "AWS SAM", "def": "An open-source framework and CloudFormation transform that adds short resource types for serverless applications." },
            { "term": "Change set", "def": "A preview of the changes CloudFormation will make to a stack, which you review and then run." },
            { "term": "Intrinsic function", "def": "A built-in template function such as !Ref, !GetAtt, !Sub or !ImportValue that is resolved at deploy time." },
            { "term": "Nested stack", "def": "A stack created as a resource of another stack, used to reuse common template pieces." },
            { "term": "Lambda layer", "def": "A .zip archive of libraries or other content that many functions can share." }
          ],
          "examTips": [
            "See Transform: AWS::Serverless-2016-10-31 → it is a SAM template; CloudFormation expands it.",
            "Need to see if an update will replace a database before running it → create a change set.",
            "Share values between independent stacks → Export in Outputs plus !ImportValue; reuse a template inside a stack → nested stack.",
            "Function dependencies over 250 MB unzipped → package as a container image in ECR (up to 10 GB)."
          ],
          "sources": [
            { "title": "AWS SAM Developer Guide: What is AWS SAM?", "url": "https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/what-is-sam.html" },
            { "title": "AWS CloudFormation User Guide: Intrinsic function reference", "url": "https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/intrinsic-function-reference.html" },
            { "title": "AWS Lambda Developer Guide: Lambda quotas", "url": "https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html" }
          ]
        },
        {
          "id": "3.1.2",
          "skill": "Separate configuration and dependencies from code using environment variables, Parameter Store, AWS AppConfig, layers and CodeArtifact.",
          "title": "Application configuration and dependencies",
          "minutes": 13,
          "content": [
            { "type": "p", "text": "The same build should run in dev, test and prod; only the **configuration** changes. Keep table names, endpoints, log levels and feature switches out of the code so you can change them without a rebuild, and keep secrets out of both code and plain environment variables." },
            { "type": "table", "headers": ["Option", "Best for", "Change without redeploying code?"], "rows": [
              ["Lambda environment variables", "Simple per-function settings such as TABLE_NAME", "No: changing them publishes a new configuration of the function"],
              ["Systems Manager Parameter Store", "Shared settings in a hierarchy, e.g. /myapp/prod/db-host", "Yes, if the code reads and caches them at runtime"],
              ["AWS Secrets Manager", "Credentials that must be rotated", "Yes, read at runtime"],
              ["AWS AppConfig", "Feature flags and settings rolled out gradually with validation", "Yes, with a deployment strategy and automatic rollback"]
            ] },
            { "type": "h", "text": "AWS AppConfig in one minute" },
            { "type": "ul", "items": [
              "Store **feature flags** or free-form configuration profiles per application and environment.",
              "**Validators** (a JSON Schema or a Lambda function) reject a bad configuration before it is deployed.",
              "**Deployment strategies** roll a change out over time, for example AppConfig.Linear50PercentEvery30Seconds or AppConfig.AllAtOnce.",
              "Attach **CloudWatch alarms** to the environment so AppConfig rolls the configuration back automatically if an alarm fires.",
              "Lambda functions read configuration through the **AppConfig Agent Lambda extension**, which caches it locally."
            ] },
            { "type": "ul", "items": [
              "A parameter of type **AWS::SSM::Parameter::Value<String>** takes a Parameter Store name and CloudFormation reads the current value at deploy time.",
              "**Dynamic references** such as {{resolve:ssm:/myapp/prod/api-url}} and {{resolve:secretsmanager:MySecret:SecretString:password}} pull values into a template without writing them in it.",
              "Pass environment-specific values as template **Parameters** or SAM samconfig.toml environments rather than editing the template per stage."
            ] },
            { "type": "ul", "items": [
              "Declare dependencies in **requirements.txt**, **package.json** or **pom.xml**, and let the build (sam build or CodeBuild) install them; do not commit installed libraries.",
              "Put libraries shared by many functions into a **Lambda layer**, versioned separately from function code.",
              "For containers, a **Dockerfile** starts FROM a base image (AWS provides Lambda base images), copies code, installs dependencies and sets the CMD to the handler.",
              "**AWS CodeArtifact** hosts private npm, PyPI, Maven and NuGet packages and can proxy public repositories through an upstream connection; developers sign in with a temporary token (aws codeartifact login)."
            ] },
            { "type": "callout", "kind": "warning", "title": "Secrets", "text": "Do not put passwords or API keys in plain Lambda environment variables or in template defaults. Use **Secrets Manager** or a **SecureString** parameter and read it at runtime with least-privilege IAM permissions." },
            { "type": "scenario", "situation": "A product team wants to turn on a new checkout feature for a small share of requests, watch error rates and switch it off within seconds if errors rise, without deploying new code.", "question": "What should the developer use?", "answer": "An **AWS AppConfig feature flag** deployed with a gradual deployment strategy and a **CloudWatch alarm** on the environment. A bad change is rolled back automatically, and turning the flag off needs no code deployment." }
          ],
          "keyTerms": [
            { "term": "AWS AppConfig", "def": "A Systems Manager capability for deploying validated configuration and feature flags gradually with automatic rollback." },
            { "term": "Feature flag", "def": "A configuration switch that turns code paths on or off at runtime without a new deployment." },
            { "term": "Dynamic reference", "def": "A {{resolve:...}} placeholder in a CloudFormation template that reads a value from Parameter Store or Secrets Manager." },
            { "term": "AWS CodeArtifact", "def": "A managed private artifact repository for packages such as npm, PyPI and Maven." },
            { "term": "Deployment strategy (AppConfig)", "def": "Rules for how fast a configuration reaches targets and how long AppConfig watches alarms before finishing." }
          ],
          "examTips": [
            "Validate config before rollout and roll back on an alarm → AWS AppConfig.",
            "Private package repository with a cached copy of public npm or PyPI → CodeArtifact with an upstream connection.",
            "Same template in many environments → Parameters, SSM parameter types or dynamic references, not a copy of the template per stage.",
            "Secret values never belong in code, in the template or in plain environment variables."
          ],
          "sources": [
            { "title": "AWS AppConfig User Guide: What is AWS AppConfig?", "url": "https://docs.aws.amazon.com/appconfig/latest/userguide/what-is-appconfig.html" },
            { "title": "AWS CloudFormation User Guide: Dynamic references", "url": "https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/dynamic-references.html" },
            { "title": "AWS CodeArtifact User Guide: What is CodeArtifact?", "url": "https://docs.aws.amazon.com/codeartifact/latest/ug/welcome.html" }
          ]
        }
      ]
    },
    {
      "id": "3.2",
      "title": "Test applications in development environments",
      "lessons": [
        {
          "id": "3.2.1",
          "skill": "Test serverless code locally and in dev stages using the SAM CLI, mocks, Lambda versions and aliases, and API Gateway stages.",
          "title": "Testing in development environments",
          "minutes": 14,
          "content": [
            { "type": "p", "text": "Good teams test in layers: fast **unit tests** with mocked AWS calls on every commit, **local runs** with the SAM CLI, then **integration tests** against real AWS resources in a dev or test stage. Production is never the first place code meets real services." },
            { "type": "h", "text": "SAM CLI commands for local testing" },
            { "type": "table", "headers": ["Command", "What it does"], "rows": [
              ["sam local invoke", "Runs one function once in a Docker container with an event file"],
              ["sam local start-api", "Runs a local HTTP server that routes requests to your functions"],
              ["sam local start-lambda", "Runs a local endpoint that the AWS SDK or CLI can call to invoke functions"],
              ["sam local generate-event", "Creates sample events, e.g. for S3, SQS or API Gateway"],
              ["sam sync --watch", "SAM Accelerate: pushes code changes to a dev stack in the cloud within seconds (not for production)"]
            ] },
            { "type": "ul", "items": [
              "**Unit tests**: mock the SDK (for example with botocore Stubber, moto, or aws-sdk-client-mock) so tests run fast and offline.",
              "**Lambda console test events** can be saved and shared with the team for repeatable manual checks.",
              "**API Gateway mock integrations** return a fixed response without a backend, so front-end teams can work before the Lambda code exists.",
              "Give each branch or developer its own stack (for example a stage name parameter) so tests do not collide."
            ] },
            { "type": "h", "text": "Versions, aliases and stage variables" },
            { "type": "ul", "items": [
              "**$LATEST** is the editable version. **Publishing a version** freezes code and configuration into an immutable, numbered version with its own ARN.",
              "An **alias** (dev, test, prod) is a named pointer to a version. Clients call the alias ARN, so you promote a release by moving the alias, not by changing callers.",
              "An alias can split traffic between two versions with **weights**, which is the basis of canary releases.",
              "**API Gateway stages** (dev, test, prod) can hold **stage variables**. Set the integration to a function ARN ending in :${stageVariables.lambdaAlias} so each stage calls a different alias.",
              "When a stage variable points to an alias, grant API Gateway permission (lambda:InvokeFunction in the function's resource policy) for **each alias**, or calls fail."
            ] },
            { "type": "callout", "kind": "tip", "title": "Exam tip", "text": "Questions that say one API, many environments, without duplicating the API usually want **stages with stage variables** pointing at **Lambda aliases**." },
            { "type": "scenario", "situation": "A developer edits a Lambda function and wants to try each change against the real DynamoDB table in a dev account, but a full sam deploy takes several minutes each time.", "question": "What speeds up the loop?", "answer": "Use **sam sync --watch** (SAM Accelerate) against the dev stack. It syncs code changes directly to the function in seconds, while sam deploy remains the path for test and production." }
          ],
          "keyTerms": [
            { "term": "Lambda version", "def": "An immutable snapshot of a function's code and configuration with its own ARN." },
            { "term": "Lambda alias", "def": "A named pointer to a version that can also split traffic between two versions." },
            { "term": "Stage variable", "def": "A name-value pair on an API Gateway stage, used in integrations such as a Lambda alias name." },
            { "term": "sam local invoke", "def": "SAM CLI command that runs a function locally in a Docker container with a test event." },
            { "term": "Mock integration", "def": "An API Gateway integration that returns a response without calling a backend." }
          ],
          "examTips": [
            "Run a Lambda function on a laptop with a sample event → sam local invoke (needs Docker).",
            "Move prod to new code without changing clients → publish a version and update the prod alias.",
            "Versions are immutable; only $LATEST can be edited.",
            "Stage variables plus aliases need invoke permissions for every alias referenced."
          ],
          "sources": [
            { "title": "AWS Lambda Developer Guide: Lambda function aliases", "url": "https://docs.aws.amazon.com/lambda/latest/dg/configuration-aliases.html" },
            { "title": "Amazon API Gateway Developer Guide: Stage variables", "url": "https://docs.aws.amazon.com/apigateway/latest/developerguide/stage-variables.html" },
            { "title": "AWS Lambda Developer Guide: Lambda function versions", "url": "https://docs.aws.amazon.com/lambda/latest/dg/configuration-versions.html" }
          ]
        }
      ]
    },
    {
      "id": "3.3",
      "title": "Automate deployment testing",
      "lessons": [
        {
          "id": "3.3.1",
          "skill": "Choose a deployment strategy and automate safe traffic shifting with hooks and alarm-based rollback.",
          "title": "Deployment strategies and automated testing",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "A deployment strategy decides how quickly users reach new code and how easily you can go back. Faster strategies are cheaper and simpler; safer ones keep the old version running until the new one proves healthy." },
            { "type": "table", "headers": ["Strategy", "How it works", "Downtime", "Rollback"], "rows": [
              ["All at once", "Update every target at the same time", "Yes, briefly", "Redeploy the old version (slow)"],
              ["Rolling", "Update targets in batches", "No, but capacity drops", "Redeploy batches"],
              ["Rolling with extra batch", "Add a new batch first, then roll", "No, full capacity kept", "Redeploy batches"],
              ["Immutable", "Launch a full new set of instances, then swap", "No", "Terminate new instances (fast)"],
              ["Blue/green", "Run a full new environment and switch traffic", "No", "Switch traffic back (fastest)"],
              ["Canary", "Send a small share first, then the rest in one step", "No", "Shift traffic back automatically"],
              ["Linear", "Shift traffic in equal steps at fixed intervals", "No", "Shift traffic back automatically"]
            ] },
            { "type": "h", "text": "Lambda traffic shifting with CodeDeploy and SAM" },
            { "type": "ul", "items": [
              "CodeDeploy moves weight on a Lambda **alias** from the old version to the new one.",
              "Predefined configurations: **LambdaCanary10Percent5Minutes** (10%, then 100% after 5 minutes), **LambdaLinear10PercentEvery1Minute** (10% more each minute) and **LambdaAllAtOnce**; custom ones are allowed.",
              "In SAM, set **AutoPublishAlias** plus **DeploymentPreference** with Type (e.g. Canary10Percent5Minutes), **Alarms** and **Hooks** (PreTraffic, PostTraffic).",
              "Hook functions run tests and must report back by calling **PutLifecycleEventHookExecutionStatus** with Succeeded or Failed; a failure stops the deployment and rolls back.",
              "If any listed **CloudWatch alarm** goes into ALARM during the shift, CodeDeploy rolls traffic back to the old version automatically."
            ] },
            { "type": "h", "text": "API Gateway canary release" },
            { "type": "p", "text": "A REST API stage can have **canary settings**: a percentage of requests goes to a canary deployment (optionally with its own stage variable values) while the rest uses the current deployment. When metrics look good you **promote** the canary; otherwise you delete it." },
            { "type": "callout", "kind": "tip", "title": "Exam tip", "text": "Words like small percentage first, then everything map to **canary**. Equal increments over time map to **linear**. Instant cutback with a full second environment maps to **blue/green**." },
            { "type": "scenario", "situation": "A payments Lambda function must be updated with no more than 10% of users exposed to a bad release, and the release must roll back without anyone watching if the error rate rises.", "question": "What should the developer configure?", "answer": "In the SAM template, set **AutoPublishAlias** and a **DeploymentPreference** of **Canary10Percent5Minutes** with a **CloudWatch alarm** on the function's errors and a PreTraffic hook that runs smoke tests. CodeDeploy rolls back automatically if the hook fails or the alarm fires." }
          ],
          "keyTerms": [
            { "term": "Canary deployment", "def": "Send a small share of traffic to the new version for a set time, then shift the rest at once." },
            { "term": "Linear deployment", "def": "Shift traffic to the new version in equal increments at regular intervals." },
            { "term": "DeploymentPreference", "def": "SAM function property that makes CodeDeploy shift alias traffic gradually with alarms and hooks." },
            { "term": "Traffic hook", "def": "A Lambda function CodeDeploy runs before or after traffic shifts to validate the release." },
            { "term": "Blue/green deployment", "def": "Run old (blue) and new (green) environments side by side and switch traffic between them." }
          ],
          "examTips": [
            "Automatic rollback during a Lambda release → CloudWatch alarms in DeploymentPreference (or the CodeDeploy deployment group).",
            "Hook Lambdas must call PutLifecycleEventHookExecutionStatus, or the deployment waits and then fails.",
            "Least exposure first, then full traffic quickly → canary; steady equal steps → linear.",
            "Fastest rollback with zero downtime → blue/green or immutable, not rolling."
          ],
          "sources": [
            { "title": "AWS SAM Developer Guide: Deploying serverless applications gradually", "url": "https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/automating-updates-to-serverless-apps.html" },
            { "title": "AWS CodeDeploy User Guide: Deployment configurations", "url": "https://docs.aws.amazon.com/codedeploy/latest/userguide/deployment-configurations.html" },
            { "title": "Amazon API Gateway Developer Guide: Canary release deployments", "url": "https://docs.aws.amazon.com/apigateway/latest/developerguide/canary-release.html" }
          ]
        }
      ]
    },
    {
      "id": "3.4",
      "title": "Deploy code by using AWS CI/CD services",
      "lessons": [
        {
          "id": "3.4.1",
          "skill": "Build a release pipeline with CodePipeline, CodeBuild buildspec.yml and CodeDeploy appspec.yml, including approvals and rollbacks.",
          "title": "CodePipeline, CodeBuild and CodeDeploy",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "The AWS developer tools split a release into three jobs. **CodePipeline** orchestrates the flow, **CodeBuild** compiles and tests, and **CodeDeploy** puts the result onto EC2 or on-premises servers, Lambda or ECS. Each pipeline has **stages** (Source, Build, Test, Deploy) made of **actions**, and artifacts move between them through an S3 artifact bucket." },
            { "type": "ul", "items": [
              "Connect to **GitHub, GitLab or Bitbucket** with **AWS CodeConnections** (formerly CodeStar Connections). Amazon S3 and Amazon ECR can also be sources. AWS CodeCommit has been closed to new customers since mid-2024, so new projects use an external Git provider.",
              "V2 pipelines support **triggers** filtered by branch, file path or Git tag, and pipeline-level **variables**.",
              "A **manual approval** action pauses the pipeline (for example before production) and can notify reviewers through an SNS topic."
            ] },
            { "type": "table", "headers": ["Part", "Purpose"], "rows": [
              ["version: 0.2", "Current buildspec format"],
              ["env: variables / parameter-store / secrets-manager", "Plain variables and values pulled securely from Parameter Store and Secrets Manager"],
              ["phases: install, pre_build, build, post_build", "Install runtimes, log in and test, compile, then package or push images"],
              ["artifacts", "Files passed to the next pipeline stage"],
              ["cache: paths", "Reuse dependencies (for example node_modules or .m2) between builds to speed them up"],
              ["reports", "Publish test and coverage reports"]
            ] },
            { "type": "p", "text": "The buildspec.yml lives in the root of the source by default. CodeBuild needs a **service role** with permission for everything the build touches, such as pushing to ECR or reading a parameter." },
            { "type": "table", "headers": ["Compute platform", "Lifecycle hooks you write (in order)"], "rows": [
              ["EC2 / on-premises", "ApplicationStop → BeforeInstall → AfterInstall → ApplicationStart → ValidateService (DownloadBundle and Install are run by CodeDeploy)"],
              ["AWS Lambda", "BeforeAllowTraffic → AfterAllowTraffic"],
              ["Amazon ECS", "BeforeInstall → AfterInstall → AfterAllowTestTraffic → BeforeAllowTraffic → AfterAllowTraffic"]
            ] },
            { "type": "ul", "items": [
              "EC2 and on-premises targets need the **CodeDeploy agent** running and an instance profile that can read the revision from S3.",
              "A **deployment group** names the targets (EC2 tags, Auto Scaling groups, a Lambda function or an ECS service) plus the deployment configuration, alarms and rollback settings.",
              "Turn on **automatic rollback** when a deployment fails or a CloudWatch alarm fires; CodeDeploy redeploys the last known good revision."
            ] },
            { "type": "callout", "kind": "warning", "title": "Common failure", "text": "If an EC2 deployment never starts on an instance, check first that the **CodeDeploy agent** is installed and running and that the **instance profile** can read the S3 artifact bucket." },
            { "type": "scenario", "situation": "A team's CodeBuild project needs a database password for integration tests. Today it is stored as a plain variable in the buildspec.yml in the GitHub repository.", "question": "How should they fix this?", "answer": "Store the password in **Secrets Manager** and reference it in the buildspec **env: secrets-manager** section. Grant the CodeBuild service role permission to read only that secret. The value never appears in the repository." }
          ],
          "keyTerms": [
            { "term": "buildspec.yml", "def": "The YAML file that tells CodeBuild which commands to run in each phase and what artifacts to output." },
            { "term": "appspec.yml", "def": "The file that tells CodeDeploy what to install and which hook scripts or functions to run." },
            { "term": "Deployment group", "def": "The set of targets and settings (configuration, alarms, rollback) for a CodeDeploy deployment." },
            { "term": "AWS CodeConnections", "def": "The service (formerly CodeStar Connections) that links AWS developer tools to GitHub, GitLab and Bitbucket." },
            { "term": "Manual approval action", "def": "A CodePipeline action that stops the pipeline until someone approves or rejects it." }
          ],
          "examTips": [
            "Know the EC2 hook order: ApplicationStop, BeforeInstall, AfterInstall, ApplicationStart, ValidateService.",
            "Lambda appspec hooks are BeforeAllowTraffic and AfterAllowTraffic only.",
            "Secrets in a build → env parameter-store or secrets-manager in the buildspec, not plain variables.",
            "Slow builds re-downloading dependencies → enable the CodeBuild cache.",
            "Human sign-off before prod → manual approval action with SNS notification."
          ],
          "sources": [
            { "title": "AWS CodeBuild User Guide: Build specification reference", "url": "https://docs.aws.amazon.com/codebuild/latest/userguide/build-spec-ref.html" },
            { "title": "AWS CodeDeploy User Guide: AppSpec hooks section", "url": "https://docs.aws.amazon.com/codedeploy/latest/userguide/reference-appspec-file-structure-hooks.html" },
            { "title": "AWS CodePipeline User Guide: What is AWS CodePipeline?", "url": "https://docs.aws.amazon.com/codepipeline/latest/userguide/welcome.html" }
          ]
        },
        {
          "id": "3.4.2",
          "skill": "Deploy and update applications on Elastic Beanstalk and Amazon ECS with the right deployment policy.",
          "title": "Elastic Beanstalk and container deployments",
          "minutes": 14,
          "content": [
            { "type": "p", "text": "**AWS Elastic Beanstalk** runs web apps on managed platforms (Node.js, Python, Java, .NET, Docker and more). You upload an **application version** and Beanstalk creates the EC2 instances, load balancer and Auto Scaling group in an **environment**. A **web server environment** serves HTTP; a **worker environment** reads jobs from an SQS queue through a local daemon and can run periodic tasks from cron.yaml." },
            { "type": "h", "text": "Beanstalk deployment policies" },
            { "type": "table", "headers": ["Policy", "Capacity during deploy", "Speed", "If it fails"], "rows": [
              ["All at once", "Drops to zero briefly (downtime)", "Fastest", "Manual redeploy of old version"],
              ["Rolling", "Reduced by one batch", "Medium", "Some instances on each version; manual redeploy"],
              ["Rolling with additional batch", "Full: an extra batch is launched first", "Medium", "Manual redeploy"],
              ["Immutable", "Full: new instances in a temporary Auto Scaling group", "Slow", "Terminate new instances; old ones untouched"],
              ["Traffic splitting", "Full: new instances get a set percentage of traffic", "Slow", "Traffic returns to old instances automatically"]
            ] },
            { "type": "ul", "items": [
              "**Blue/green** in Beanstalk: clone the environment, deploy to the clone, then **Swap environment URLs** (a CNAME swap). Swap back to roll back. Keep databases outside the environment so both can use them.",
              "**.ebextensions/*.config** files in the source bundle set options and install packages; **.platform/hooks** run scripts on Amazon Linux 2 and later platforms.",
              "**Saved configurations** capture environment settings to create identical environments.",
              "**Managed platform updates** apply minor and patch updates in a weekly maintenance window."
            ] },
            { "type": "h", "text": "Amazon ECS deployments" },
            { "type": "ul", "items": [
              "**Rolling update** (default): minimumHealthyPercent and maximumPercent decide how many old tasks stop and new tasks start at once. The **deployment circuit breaker** can roll back automatically when new tasks keep failing.",
              "**Blue/green**: run a new task set behind the load balancer and shift traffic, either with **CodeDeploy** (canary, linear or all at once, plus test traffic hooks) or with ECS built-in blue/green deployments.",
              "Push images to **Amazon ECR** and tag them with a unique value such as the Git commit ID; turn on **tag immutability** so a tag like v1.4.2 can never be overwritten. Avoid deploying from a moving latest tag.",
              "**AWS App Runner** builds and runs a container web service from an image or source repository with minimal setup, when you do not want to manage ECS clusters."
            ] },
            { "type": "callout", "kind": "tip", "title": "Exam tip", "text": "Beanstalk with no reduction in capacity and the fastest, safest rollback → **Immutable**. Zero downtime and the ability to test the new version on a separate URL first → **blue/green with a CNAME swap**." },
            { "type": "scenario", "situation": "A team runs a production Elastic Beanstalk environment at full load. A failed rolling deployment last month left the fleet with mixed versions and degraded capacity.", "question": "Which deployment policy should they use now?", "answer": "**Immutable**. New instances launch in a temporary Auto Scaling group and join only after they pass health checks, so capacity never drops, and a failure is undone by terminating the new instances." }
          ],
          "keyTerms": [
            { "term": "Elastic Beanstalk environment", "def": "The set of AWS resources (EC2, load balancer, Auto Scaling) running one version of an application." },
            { "term": "Immutable deployment", "def": "Deploy to a fresh set of instances and move them into service only once they are healthy." },
            { "term": "CNAME swap", "def": "Beanstalk action that swaps the URLs of two environments to switch traffic for blue/green." },
            { "term": ".ebextensions", "def": "A folder of .config files in the source bundle that customizes a Beanstalk environment." },
            { "term": "ECR tag immutability", "def": "A repository setting that stops an existing image tag from being overwritten." },
            { "term": "Deployment circuit breaker", "def": "An ECS setting that stops a failing rolling deployment and can roll back to the last working version." }
          ],
          "examTips": [
            "All at once = downtime; rolling = reduced capacity; rolling with additional batch = full capacity; immutable = full capacity plus easy rollback.",
            "Blue/green on Beanstalk is not a deployment policy: it is two environments plus Swap environment URLs.",
            "Long-running background jobs from a queue on Beanstalk → worker environment.",
            "ECS blue/green with canary or linear traffic shifting → CodeDeploy with an ECS deployment group."
          ],
          "sources": [
            { "title": "AWS Elastic Beanstalk Developer Guide: Deployment policies and settings", "url": "https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/using-features.rolling-version-deploy.html" },
            { "title": "AWS Elastic Beanstalk Developer Guide: Blue/Green deployments", "url": "https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/using-features.CNAMESwap.html" },
            { "title": "Amazon ECS Developer Guide: Deployment types", "url": "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/deployment-types.html" }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d3-q1", "skill": "3.1.1", "type": "single", "difficulty": "easy",
      "question": "A developer must update a production CloudFormation stack that holds an RDS database. Before applying the new template, the team lead wants to know whether any resource will be replaced. What should the developer do?",
      "options": [
        "Run the update with termination protection turned on",
        "Validate the template with the validate-template command",
        "Create a change set and review the proposed changes",
        "Deploy the template to a new stack and compare the two"
      ],
      "answer": [2],
      "explanation": "A change set shows each resource that will be added, modified or removed and whether a modification needs replacement, without changing anything until you run it. Validate-template only checks syntax, and termination protection stops stack deletion, not resource replacement during an update."
    },
    {
      "id": "d3-q2", "skill": "3.1.1", "type": "multi", "difficulty": "medium",
      "question": "A data science team packages a Python Lambda function with machine learning libraries that total 1.8 GB unzipped. Several other functions use the same small utility module. Which approaches meet these needs? (Choose two.)",
      "options": [
        "Upload the function as a .zip archive from an S3 bucket",
        "Package the ML function as a container image stored in Amazon ECR",
        "Split the ML libraries across five Lambda layers",
        "Put the shared utility module in a Lambda layer used by the other functions",
        "Store the libraries in /tmp and download them on every invocation"
      ],
      "answer": [1, 3],
      "explanation": "Container images can be up to 10 GB, so they fit 1.8 GB of ML libraries, and a layer is the standard way to share small common code across functions. A .zip from S3 and layers both count toward the 250 MB unzipped limit, so splitting across layers does not help, and downloading to /tmp each time adds cold start delay and cost."
    },
    {
      "id": "d3-q3", "skill": "3.1.2", "type": "single", "difficulty": "medium",
      "question": "A mobile backend team wants to enable a new pricing feature for some users, validate the configuration against a JSON schema before rollout, and roll back automatically if a CloudWatch alarm on 5xx errors fires. Code deployments must not be needed to change the setting. Which service should they use?",
      "options": [
        "Lambda environment variables updated by a pipeline",
        "Systems Manager Parameter Store with a standard String parameter",
        "AWS Secrets Manager with automatic rotation",
        "AWS AppConfig feature flags with a deployment strategy"
      ],
      "answer": [3],
      "explanation": "AWS AppConfig supports feature flags, schema or Lambda validators, gradual deployment strategies and automatic rollback when an attached CloudWatch alarm fires. Parameter Store can hold the value but has no built-in validation, gradual rollout or alarm-based rollback, and Secrets Manager is meant for credentials."
    },
    {
      "id": "d3-q4", "skill": "3.1.2", "type": "single", "difficulty": "easy",
      "question": "A company's build servers download npm packages straight from the public registry. Security now requires that builds use only an approved private repository, while still being able to pull public packages through it. What should the developer set up?",
      "options": [
        "An AWS CodeArtifact repository with an upstream connection to the public npm registry",
        "An Amazon S3 bucket that stores copies of every npm package",
        "A Lambda layer that contains all npm packages the company uses",
        "An Amazon ECR repository that stores npm packages as images"
      ],
      "answer": [0],
      "explanation": "CodeArtifact hosts private npm repositories and can fetch and cache public packages through an external upstream connection, so builds point at one controlled registry. An S3 bucket or a layer is not a package registry that npm can resolve versions from, and ECR stores container images, not npm packages."
    },
    {
      "id": "d3-q5", "skill": "3.2.1", "type": "single", "difficulty": "medium",
      "question": "A REST API in API Gateway has dev and prod stages. The integration points to a Lambda function ARN that ends with a stage variable that names an alias. Calls to the prod stage return an internal server error, while dev works. The prod alias exists. What is the most likely cause?",
      "options": [
        "Stage variables cannot be used in Lambda integrations",
        "The function's resource policy does not allow API Gateway to invoke the prod alias",
        "The prod alias points to $LATEST instead of a published version",
        "The API was not redeployed to the dev stage"
      ],
      "answer": [1],
      "explanation": "When an integration uses a stage variable for the alias, API Gateway needs lambda:InvokeFunction permission on each alias it calls; without it, the prod stage fails while dev works. Stage variables are fully supported in Lambda integrations, and an alias pointing to $LATEST would still be invocable."
    },
    {
      "id": "d3-q6", "skill": "3.2.1", "type": "multi", "difficulty": "medium",
      "question": "A developer wants to test a SAM application on a laptop before deploying: run one function with a sample S3 event, and call the API endpoints from a browser. Which SAM CLI commands should they use? (Choose two.)",
      "options": [
        "sam local generate-event s3 put, then sam local invoke with that event",
        "sam deploy --guided to a production stack",
        "sam package to upload artifacts to S3",
        "sam logs to stream CloudWatch logs",
        "sam local start-api"
      ],
      "answer": [0, 4],
      "explanation": "sam local generate-event creates a sample S3 event and sam local invoke runs the function with it in a local container, while sam local start-api serves the API routes on localhost for a browser. sam deploy and sam package send code to AWS rather than testing locally, and sam logs only reads logs of a deployed function."
    },
    {
      "id": "d3-q7", "skill": "3.3.1", "type": "single", "difficulty": "medium",
      "question": "A developer uses AWS SAM to release a new version of an order-processing Lambda function. The team wants 10% of traffic on the new version for five minutes, then all traffic, with automatic rollback if errors rise. What should the developer add to the function?",
      "options": [
        "A ReservedConcurrentExecutions value of 10",
        "Two aliases with an API Gateway canary release of 10%",
        "AutoPublishAlias and a DeploymentPreference of type Canary10Percent5Minutes with a CloudWatch alarm",
        "AutoPublishAlias and a DeploymentPreference of type Linear10PercentEvery1Minute"
      ],
      "answer": [2],
      "explanation": "Canary10Percent5Minutes sends 10% of traffic to the new version for five minutes and then the rest, and listed CloudWatch alarms make CodeDeploy roll back automatically. The linear option shifts 10% every minute instead, and reserved concurrency limits scaling rather than splitting traffic."
    },
    {
      "id": "d3-q8", "skill": "3.3.1", "type": "multi", "difficulty": "hard",
      "question": "A team uses CodeDeploy traffic shifting for Lambda with a PreTraffic hook function. Deployments stay in progress for a long time and then fail, although the hook's tests pass. Which statements explain the behavior or describe a correct fix? (Choose two.)",
      "options": [
        "The hook must return HTTP 200 from an API Gateway endpoint",
        "PreTraffic hooks only run for the AllAtOnce configuration",
        "The hook function must call PutLifecycleEventHookExecutionStatus with a status of Succeeded",
        "The hook function's execution role needs permission for codedeploy:PutLifecycleEventHookExecutionStatus",
        "The new function version must be deleted before the hook runs"
      ],
      "answer": [2, 3],
      "explanation": "CodeDeploy waits for the hook to report its result through PutLifecycleEventHookExecutionStatus; if the call is missing or denied, the deployment times out and fails even when tests pass. Hooks run for every Lambda deployment configuration, and they are invoked directly by CodeDeploy, not through API Gateway."
    },
    {
      "id": "d3-q9", "skill": "3.4.1", "type": "single", "difficulty": "easy",
      "question": "A developer writes a CodeDeploy appspec.yml for an application on EC2 instances. A script must stop the web server before the new files are copied. In which lifecycle hook should the developer place the script?",
      "options": [
        "AfterInstall",
        "ValidateService",
        "ApplicationStart",
        "ApplicationStop"
      ],
      "answer": [3],
      "explanation": "ApplicationStop is the first hook in an EC2 or on-premises deployment and runs before the new revision is downloaded and installed, so it is the place to stop the running service. AfterInstall and ApplicationStart run after the files are copied, and ValidateService runs last to check the deployment."
    },
    {
      "id": "d3-q10", "skill": "3.4.1", "type": "single", "difficulty": "medium",
      "question": "A pipeline uses GitHub as its source through AWS CodeConnections, then CodeBuild. Each build spends several minutes downloading the same Maven dependencies, and the team also wants a person to approve releases before the production deploy stage. What should the developer do?",
      "options": [
        "Move the source to AWS CodeCommit and add a second CodeBuild project for approvals",
        "Add a cache section with the Maven repository path to buildspec.yml and add a manual approval action before the production stage",
        "Increase the CodeBuild compute type and add a CodeDeploy ValidateService hook for approval",
        "Commit the dependencies to the repository and add an SNS topic to the Source stage"
      ],
      "answer": [1],
      "explanation": "The buildspec cache section keeps dependency folders between builds, and a CodePipeline manual approval action pauses the release until someone approves it. A larger compute type does not avoid repeated downloads, ValidateService is an automated health check rather than a human approval, and CodeCommit is closed to new customers."
    },
    {
      "id": "d3-q11", "skill": "3.4.2", "type": "single", "difficulty": "medium",
      "question": "A company runs an Elastic Beanstalk web app at high load. Deployments must keep full capacity, and if the new version fails health checks the rollback must be quick and must not touch the existing instances. Which deployment policy should the developer choose?",
      "options": [
        "Immutable",
        "Rolling",
        "All at once",
        "Rolling with additional batch"
      ],
      "answer": [0],
      "explanation": "Immutable deployments launch new instances in a temporary Auto Scaling group and add them only after they are healthy, so capacity stays full and a failure is undone by terminating the new instances. Rolling with additional batch also keeps capacity, but it updates existing instances in place, so a failed release must be redeployed batch by batch."
    },
    {
      "id": "d3-q12", "skill": "3.4.2", "type": "multi", "difficulty": "hard",
      "question": "A team deploys a containerized service to Amazon ECS from images in Amazon ECR. Last week someone pushed a new image with an old tag and production started running untested code. The team also wants failing rolling deployments to revert without manual work. Which actions should the developer take? (Choose two.)",
      "options": [
        "Always deploy the image tagged latest so tasks get the newest build",
        "Turn on tag immutability for the ECR repository and tag images with the commit ID",
        "Set minimumHealthyPercent to 0 in the service",
        "Move the service to an Elastic Beanstalk worker environment",
        "Enable the ECS deployment circuit breaker with rollback"
      ],
      "answer": [1, 4],
      "explanation": "Tag immutability stops anyone from overwriting an existing tag, and unique commit-based tags make each deployment traceable. The deployment circuit breaker with rollback detects tasks that keep failing and returns the service to the last working deployment, while deploying a moving latest tag causes exactly the drift the team saw."
    }
  ]
};
