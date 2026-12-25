/* Domain 2: Security (26%). All explanations, scenarios and questions are our own writing.
   Content blocks: p, h, ul, ol, table, callout, scenario. **bold** works inside text. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d2"] = {
  "id": "d2",
  "number": 2,
  "title": "Security",
  "weight": 26,
  "summary": "This domain tests whether you can write applications that prove who is calling, allow only what is needed, and protect data everywhere it goes. You give code permissions through IAM roles and temporary credentials, sign users in with Amazon Cognito and protect APIs with authorizers. You encrypt data with AWS KMS and service-side encryption, enforce TLS in transit, and keep passwords, API keys and other secrets out of your code by loading them from Secrets Manager or Parameter Store at runtime.",
  "objectives": [
    "Read an IAM policy and predict the result of policy evaluation, including explicit deny.",
    "Give EC2, ECS and Lambda workloads permissions through roles instead of access keys.",
    "Use STS AssumeRole and resource-based policies for cross-account and cross-service access.",
    "Choose between Cognito user pools and identity pools for sign-in and AWS access.",
    "Protect API Gateway APIs with Cognito, Lambda, IAM and JWT authorizers.",
    "Explain envelope encryption and when to call GenerateDataKey instead of Encrypt.",
    "Pick the right S3 server-side encryption option and enforce TLS with bucket policies.",
    "Store and rotate secrets with Secrets Manager or Parameter Store and cache them in Lambda.",
    "Keep sensitive data out of code, environment variables and logs."
  ],
  "tasks": [
    {
      "id": "2.1",
      "title": "Implement authentication and authorization for applications and APIs",
      "lessons": [
        {
          "id": "2.1.1",
          "skill": "Give application code least-privilege access with IAM roles, policies and temporary credentials, including across accounts.",
          "title": "IAM for application code",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "Every AWS API call your code makes is signed with credentials and checked against **IAM policies**. As a developer the rule is simple: code should never carry long-term access keys. Instead it runs under an **IAM role** and receives **temporary credentials** from AWS STS, which the SDK finds automatically through its credential provider chain." },
            { "type": "table", "headers": ["Workload", "How it gets a role", "Notes"], "rows": [
              ["Amazon EC2", "Instance profile attached to the instance", "SDK reads credentials from the instance metadata service (use IMDSv2)"],
              ["Amazon ECS task", "Task role in the task definition", "The separate task execution role is for ECS itself: pulling images, writing logs"],
              ["AWS Lambda", "Execution role on the function", "Credentials are injected as environment variables for each execution environment"],
              ["Developer laptop / CI", "IAM Identity Center or AssumeRole", "Short-lived sessions instead of stored keys"]
            ] },
            { "type": "ol", "items": [
              "Everything starts as an **implicit deny**.",
              "If any applicable policy has an **explicit Deny** that matches, the answer is deny. Nothing can override it.",
              "Otherwise, if an identity-based or resource-based policy **Allows** the action (and no permissions boundary, SCP or session policy blocks it), the answer is allow.",
              "For **cross-account** access, both sides must allow: the caller's identity policy and the resource policy (or the role trust policy) in the other account."
            ] },
            { "type": "h", "text": "Identity-based vs resource-based policies" },
            { "type": "ul", "items": [
              "**Identity-based policies** attach to users, groups and roles and say what that identity can do.",
              "**Resource-based policies** attach to a resource (S3 bucket, SQS queue, KMS key, Lambda function) and name a **Principal** who may use it.",
              "A **Lambda resource policy** controls who can invoke the function, for example allowing s3.amazonaws.com or another account. You add statements with AddPermission.",
              "A **role trust policy** is a resource-based policy that says who may call **sts:AssumeRole** on the role."
            ] },
            { "type": "callout", "kind": "tip", "title": "Temporary credentials", "text": "**AssumeRole** returns an access key ID, secret access key and **session token** that expire (1 hour by default, up to the role's maximum session duration of 12 hours). If a call fails with ExpiredToken, refresh the credentials rather than switching to long-term keys." },
            { "type": "p", "text": "**ABAC** (attribute-based access control) writes policies that compare tags, such as allowing access only when aws:ResourceTag/project matches aws:PrincipalTag/project, so one policy scales across many teams. To check a policy before shipping, use the **IAM policy simulator**, and use **IAM Access Analyzer** to find resources shared outside your account and to generate least-privilege policies from CloudTrail activity." },
            { "type": "scenario", "situation": "A Lambda function in account A must read objects from a bucket in account B. The developer added s3:GetObject to the execution role, but calls still return AccessDenied.", "question": "What is missing?", "answer": "Cross-account access needs both sides to allow. Account B must add a **bucket policy** that grants s3:GetObject to the account A execution role (or account A can assume a role in account B whose policies allow the read). If the objects use SSE-KMS, the **KMS key policy** in account B must also allow the role to decrypt." }
          ],
          "keyTerms": [
            { "term": "Execution role", "def": "The IAM role a Lambda function assumes; its policies decide which AWS APIs the code can call." },
            { "term": "Explicit deny", "def": "A Deny statement that matches a request; it always wins over any Allow." },
            { "term": "Resource-based policy", "def": "A policy attached to a resource that names which principals can use it." },
            { "term": "AssumeRole", "def": "The STS API that returns temporary credentials for a role, used for cross-account and delegated access." },
            { "term": "Trust policy", "def": "The resource-based policy on a role that lists who is allowed to assume it." },
            { "term": "ABAC", "def": "Attribute-based access control: permissions decided by comparing tags on principals and resources." }
          ],
          "examTips": [
            "Any answer that puts access keys in code, config files or environment variables is wrong; pick a role.",
            "AccessDenied across accounts usually means one side (resource policy, trust policy or KMS key policy) is missing.",
            "Allow another service or account to invoke a Lambda function: add a statement to the function's resource-based policy.",
            "ECS: application permissions go on the task role, not the task execution role."
          ],
          "sources": [
            { "title": "IAM User Guide: Policy evaluation logic", "url": "https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html" },
            { "title": "IAM User Guide: IAM roles", "url": "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles.html" },
            { "title": "Lambda Developer Guide: Resource-based policies", "url": "https://docs.aws.amazon.com/lambda/latest/dg/access-control-resource-based.html" }
          ]
        },
        {
          "id": "2.1.2",
          "skill": "Authenticate users with Amazon Cognito and authorize API calls with API Gateway authorizers.",
          "title": "Amazon Cognito and API authorizers",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "Amazon Cognito has two parts that are easy to confuse. A **user pool** is a user directory: it signs people in and hands back **JSON Web Tokens (JWTs)**. An **identity pool** exchanges a token for **temporary AWS credentials** so a browser or mobile app can call AWS services directly." },
            { "type": "table", "headers": ["", "User pool", "Identity pool"], "rows": [
              ["Answers the question", "Who is this user?", "What AWS credentials should this user get?"],
              ["Output", "ID token, access token, refresh token (JWTs)", "Temporary AWS credentials from STS, mapped to an IAM role"],
              ["Sign-in options", "Username/password, MFA, managed login (hosted UI), SAML, OIDC, social providers", "Accepts tokens from user pools, social providers, SAML, OIDC or developer-authenticated identities"],
              ["Guest users", "No", "Yes, through an unauthenticated role"],
              ["Typical use", "Protecting your own APIs and apps", "Letting a mobile app upload straight to S3 or read DynamoDB"]
            ] },
            { "type": "h", "text": "The three user pool tokens" },
            { "type": "ul", "items": [
              "**ID token**: claims about the user (email, name, groups). Use it to identify the user in your app.",
              "**Access token**: scopes and groups; use it to authorize calls to APIs and to user pool APIs.",
              "**Refresh token**: gets new ID and access tokens without signing in again (valid much longer)."
            ] },
            { "type": "h", "text": "API Gateway authorizer options" },
            { "type": "table", "headers": ["Authorizer", "Works with", "When to pick it"], "rows": [
              ["Cognito user pool authorizer", "REST APIs", "Users already sign in with a Cognito user pool; no code needed"],
              ["JWT authorizer", "HTTP APIs", "Validate tokens from Cognito or any OIDC/OAuth 2.0 issuer by issuer and audience"],
              ["Lambda authorizer (TOKEN)", "REST APIs", "Custom logic on a single bearer token header, such as a third-party token"],
              ["Lambda authorizer (REQUEST)", "REST and HTTP APIs", "Decide from headers, query strings, stage variables or context together"],
              ["IAM authorization", "REST, HTTP, WebSocket", "Callers are AWS principals that sign requests with Signature Version 4"]
            ] },
            { "type": "callout", "kind": "warning", "title": "Authorizer caching", "text": "A Lambda authorizer result can be **cached** by identity source for a TTL (300 seconds by default, up to 3,600). The cached policy applies to the whole API, so a policy that only allows the first method called can cause unexpected 403 errors on other methods. Return a policy that covers every resource the caller may use, or lower the TTL." },
            { "type": "scenario", "situation": "A mobile app signs users in with a Cognito user pool. The team now wants the app to upload photos directly to a per-user prefix in S3 without passing files through an API.", "question": "What should they add?", "answer": "A **Cognito identity pool** that trusts the user pool. Signed-in users exchange their tokens for temporary credentials of an authenticated IAM role whose policy limits uploads to a prefix using the ${cognito-identity.amazonaws.com:sub} policy variable." }
          ],
          "keyTerms": [
            { "term": "User pool", "def": "A Cognito user directory that handles sign-up and sign-in and issues JWTs." },
            { "term": "Identity pool", "def": "A Cognito feature that trades identity tokens for temporary AWS credentials, including for guests." },
            { "term": "JWT", "def": "JSON Web Token: a signed token carrying claims, such as the ID and access tokens from a user pool." },
            { "term": "Lambda authorizer", "def": "A Lambda function that API Gateway calls to decide whether a request is allowed, returning an IAM policy." },
            { "term": "SigV4", "def": "Signature Version 4: the way AWS SDKs sign requests with credentials; used by IAM authorization." }
          ],
          "examTips": [
            "\"Sign in users\" or \"protect an API for app users\" points to a user pool; \"give users AWS credentials\" or \"guest access\" points to an identity pool.",
            "Custom or third-party tokens on a REST API need a Lambda authorizer; Cognito tokens on a REST API need the Cognito authorizer.",
            "HTTP APIs use JWT authorizers; they do not support the Cognito user pool authorizer type of REST APIs.",
            "Service-to-service calls from AWS principals: IAM authorization with SigV4."
          ],
          "sources": [
            { "title": "Amazon Cognito Developer Guide", "url": "https://docs.aws.amazon.com/cognito/latest/developerguide/what-is-amazon-cognito.html" },
            { "title": "API Gateway Developer Guide: Lambda authorizers", "url": "https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-use-lambda-authorizer.html" }
          ]
        }
      ]
    },
    {
      "id": "2.2",
      "title": "Implement encryption by using AWS services",
      "lessons": [
        {
          "id": "2.2.1",
          "skill": "Encrypt application data with AWS KMS keys, envelope encryption, key policies and encryption context.",
          "title": "AWS KMS and envelope encryption",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "**AWS Key Management Service (KMS)** creates and guards keys that never leave its hardware security modules unencrypted. Your code asks KMS to do cryptographic work, and every call is checked against the **key policy** and logged in CloudTrail." },
            { "type": "table", "headers": ["Key type", "Who manages it", "What you control"], "rows": [
              ["AWS owned key", "AWS, shared across accounts", "Nothing; not visible in your account; free"],
              ["AWS managed key (aws/s3, aws/lambda...)", "AWS, in your account", "You can see and audit it, but not change its policy; rotates every year"],
              ["Customer managed key", "You", "Key policy, grants, rotation schedule, enable/disable, deletion, cross-account use"]
            ] },
            { "type": "h", "text": "Why envelope encryption" },
            { "type": "p", "text": "The **Encrypt** API accepts at most **4 KB** of plaintext, and sending large files to KMS would be slow. Instead you use **envelope encryption**:" },
            { "type": "ol", "items": [
              "Call **GenerateDataKey**. KMS returns a plaintext data key and the same key encrypted under your KMS key.",
              "Encrypt the data locally with the plaintext data key, then erase it from memory.",
              "Store the **encrypted data key** next to the ciphertext.",
              "To read, call **Decrypt** on the encrypted data key, then decrypt the data locally."
            ] },
            { "type": "callout", "kind": "tip", "title": "Throttling", "text": "KMS has per-Region request quotas for cryptographic operations. High-volume apps that call KMS for every object can get **ThrottlingException**. Fixes: retry with backoff, **cache data keys** with the AWS Encryption SDK, use **S3 Bucket Keys**, or request a quota increase." },
            { "type": "ul", "items": [
              "**Key policy**: every KMS key has one, and without it allowing access (directly or by enabling IAM policies) no one can use the key.",
              "**Grants**: temporary, programmatic permissions often used by AWS services acting for you; they can be retired or revoked.",
              "**Encryption context**: non-secret key-value pairs bound to the ciphertext. The same context must be supplied to decrypt, and it appears in CloudTrail for auditing.",
              "**Automatic rotation** for symmetric customer managed keys is optional (default every 365 days, configurable); old key material stays to decrypt old data, so no re-encryption is needed.",
              "**Multi-Region keys** share key material and key ID across Regions so data encrypted in one Region can be decrypted in another."
            ] },
            { "type": "scenario", "situation": "An app encrypts 50 MB reports before storing them. A developer calls kms:Encrypt directly on each file and gets a validation error.", "question": "How should the code change?", "answer": "Use **envelope encryption**: call GenerateDataKey (or use the AWS Encryption SDK, which does this for you), encrypt the report locally with the data key, and store the encrypted data key with the report. KMS Encrypt only handles up to 4 KB." }
          ],
          "keyTerms": [
            { "term": "Customer managed key", "def": "A KMS key you create and control, including its key policy and rotation." },
            { "term": "Data key", "def": "A symmetric key generated by KMS for encrypting data outside KMS." },
            { "term": "Envelope encryption", "def": "Encrypting data with a data key and then encrypting that data key with a KMS key." },
            { "term": "Key policy", "def": "The resource-based policy that controls access to a KMS key." },
            { "term": "Encryption context", "def": "Key-value pairs bound to ciphertext that must match on decrypt and are logged for auditing." }
          ],
          "examTips": [
            "Data larger than 4 KB → GenerateDataKey and envelope encryption, not Encrypt.",
            "ThrottlingException from KMS in a busy app → data key caching, S3 Bucket Keys, backoff or quota increase.",
            "Need to control the key policy, rotation or cross-account sharing → customer managed key.",
            "Decrypt fails with InvalidCiphertextException after a code change → check that the same encryption context is passed."
          ],
          "sources": [
            { "title": "AWS KMS Developer Guide: Concepts", "url": "https://docs.aws.amazon.com/kms/latest/developerguide/concepts.html" },
            { "title": "AWS Encryption SDK Developer Guide", "url": "https://docs.aws.amazon.com/encryption-sdk/latest/developer-guide/introduction.html" }
          ]
        },
        {
          "id": "2.2.2",
          "skill": "Protect data at rest and in transit with S3 encryption options, bucket policies, ACM certificates and service-level encryption.",
          "title": "Encryption at rest and in transit",
          "minutes": 14,
          "content": [
            { "type": "p", "text": "Most AWS data services encrypt at rest with a setting or by default. Your job on the exam is to pick the option that meets the control and audit requirement, and to make sure data in transit uses **TLS**." },
            { "type": "table", "headers": ["S3 option", "Who holds the key", "Choose it when"], "rows": [
              ["SSE-S3", "S3 (AES-256), default for new objects", "You just need encryption at rest with no extra cost or audit"],
              ["SSE-KMS", "A KMS key (AWS managed or customer managed)", "You need key access control, CloudTrail audit of key use, or rotation control"],
              ["DSSE-KMS", "KMS, two layers of encryption", "A compliance rule demands dual-layer encryption"],
              ["SSE-C", "You supply the key with every request", "You must manage keys yourself; S3 does not store the key; HTTPS required"],
              ["Client-side encryption", "Your application", "Data must be encrypted before it leaves your code"]
            ] },
            { "type": "callout", "kind": "tip", "title": "S3 Bucket Keys", "text": "With SSE-KMS, every object operation can mean a KMS call. Turning on an **S3 Bucket Key** makes S3 use a short-lived bucket-level key, cutting KMS requests (and cost and throttling) by a large amount." },
            { "type": "h", "text": "Enforcing rules with bucket policies" },
            { "type": "ul", "items": [
              "Deny any request where **aws:SecureTransport** is false to force HTTPS.",
              "Deny PutObject unless **s3:x-amz-server-side-encryption** is aws:kms (or require a specific key with s3:x-amz-server-side-encryption-aws-kms-key-id).",
              "Set **default encryption** on the bucket so objects uploaded without headers are still encrypted the way you want."
            ] },
            { "type": "h", "text": "TLS certificates and other services" },
            { "type": "ul", "items": [
              "**AWS Certificate Manager (ACM)** issues free public certificates and renews them automatically for integrated services: ALB, CloudFront, API Gateway custom domains.",
              "Certificates for **CloudFront** (and edge-optimized API Gateway domains) must be in **us-east-1**; Regional APIs and ALBs use a certificate in their own Region.",
              "**DynamoDB** always encrypts at rest; choose AWS owned, AWS managed or customer managed key.",
              "**SQS** and **SNS** support server-side encryption (SQS uses SSE-SQS by default; pick SSE-KMS for key control). Producers then need kms:GenerateDataKey and consumers kms:Decrypt on that key.",
              "**Lambda environment variables** are encrypted at rest; use a customer managed key and encryption helpers if values must stay encrypted until your code decrypts them, but prefer Secrets Manager for real secrets."
            ] },
            { "type": "scenario", "situation": "A security review says a bucket must reject any upload that is not encrypted with the company's customer managed KMS key and any request over plain HTTP.", "question": "What do you configure?", "answer": "A **bucket policy** with two Deny statements: one for requests where aws:SecureTransport is false, and one for PutObject where the KMS key ID condition does not match the approved key. Also set the bucket's default encryption to SSE-KMS with that key and enable a Bucket Key." }
          ],
          "keyTerms": [
            { "term": "SSE-KMS", "def": "S3 server-side encryption using a KMS key, with access control and CloudTrail logging of key use." },
            { "term": "SSE-C", "def": "S3 server-side encryption with a key the customer sends in each request; S3 never stores it." },
            { "term": "S3 Bucket Key", "def": "A bucket-level key derived from a KMS key that reduces the number of KMS calls for SSE-KMS." },
            { "term": "aws:SecureTransport", "def": "A condition key that is true when the request uses TLS; used to deny plain HTTP." },
            { "term": "ACM", "def": "AWS Certificate Manager: provisions and renews TLS certificates for AWS services." }
          ],
          "examTips": [
            "Audit who used the key, or control the key → SSE-KMS, not SSE-S3.",
            "Many KMS calls or KMS throttling from S3 uploads → enable S3 Bucket Keys.",
            "Force HTTPS → bucket policy Deny when aws:SecureTransport is false.",
            "CloudFront custom domain certificate → request it in ACM in us-east-1."
          ],
          "sources": [
            { "title": "Amazon S3 User Guide: Protecting data with encryption", "url": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingEncryption.html" },
            { "title": "Amazon S3 User Guide: S3 Bucket Keys", "url": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/bucket-key.html" },
            { "title": "AWS Certificate Manager User Guide", "url": "https://docs.aws.amazon.com/acm/latest/userguide/acm-overview.html" }
          ]
        }
      ]
    },
    {
      "id": "2.3",
      "title": "Manage sensitive data in application code",
      "lessons": [
        {
          "id": "2.3.1",
          "skill": "Store, rotate and retrieve secrets with Secrets Manager and Parameter Store, and keep sensitive data out of code and logs.",
          "title": "Secrets Manager, Parameter Store and sensitive data",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "A database password in source code ends up in Git history, build logs and every laptop that clones the repo. The fix is to keep **secrets in a managed store**, give the code's role permission to read them, and **fetch them at runtime**." },
            { "type": "table", "headers": ["", "AWS Secrets Manager", "SSM Parameter Store"], "rows": [
              ["Built for", "Secrets: database credentials, API keys, tokens", "Configuration values and simple secrets"],
              ["Rotation", "Built-in automatic rotation with a Lambda function; managed rotation for RDS, Aurora, Redshift, DocumentDB", "No built-in rotation (you build it yourself)"],
              ["Encryption", "Always encrypted with KMS", "SecureString uses KMS; String and StringList are plain"],
              ["Size and tiers", "Up to 64 KB per secret", "Standard: 4 KB, free; Advanced: 8 KB, parameter policies, charged"],
              ["Cost", "Per secret per month plus API calls", "Standard parameters at no extra charge (higher throughput is charged)"],
              ["Extras", "Cross-account sharing with resource policies, multi-Region replication", "Hierarchies like /app/prod/db-url, versions, labels"]
            ] },
            { "type": "callout", "kind": "tip", "title": "Choosing quickly", "text": "If the question says **automatic rotation** of database credentials, pick **Secrets Manager**. If it says cheap or free storage of **configuration** with some encrypted values, pick **Parameter Store** with SecureString." },
            { "type": "h", "text": "Retrieving secrets efficiently" },
            { "type": "ul", "items": [
              "Read the secret **once during init** (outside the Lambda handler) and cache it; do not call the API on every request.",
              "The **AWS Parameters and Secrets Lambda Extension** runs a local HTTP cache (port 2773 by default) inside the execution environment, reducing latency and API cost.",
              "Client-side caching libraries for Secrets Manager do the same in other runtimes. Pick a cache TTL short enough to pick up rotated values.",
              "The role needs secretsmanager:GetSecretValue or ssm:GetParameter, plus kms:Decrypt if a customer managed key is used.",
              "CloudFormation can resolve secrets at deploy time with dynamic references (resolve:secretsmanager and resolve:ssm-secure)."
            ] },
            { "type": "h", "text": "Keeping sensitive data out of logs" },
            { "type": "ul", "items": [
              "Never log full tokens, passwords or card numbers; log ids and outcomes instead.",
              "**CloudWatch Logs data protection policies** detect and **mask** sensitive data such as email addresses or credentials in log groups, with audit findings.",
              "**Amazon Macie** scans S3 buckets to discover and report sensitive data such as PII.",
              "Classify data (public, internal, confidential, restricted) so the team knows which fields need encryption and masking."
            ] },
            { "type": "scenario", "situation": "A Lambda function reads an RDS password from a plaintext environment variable. Security wants the password rotated every 30 days without redeploying the function.", "question": "What should the developer do?", "answer": "Move the password to **Secrets Manager** with **automatic rotation** every 30 days, grant the execution role secretsmanager:GetSecretValue, and have the function fetch and cache the secret (for example with the Parameters and Secrets Lambda Extension). A rotation does not require a redeploy because the code always reads the current version." }
          ],
          "keyTerms": [
            { "term": "Secrets Manager", "def": "A service that stores, encrypts and automatically rotates secrets such as database credentials." },
            { "term": "Parameter Store", "def": "A Systems Manager capability for hierarchical configuration data and SecureString secrets." },
            { "term": "SecureString", "def": "A Parameter Store parameter type encrypted with a KMS key." },
            { "term": "Rotation", "def": "Regularly replacing a secret's value; Secrets Manager does this with a rotation Lambda function." },
            { "term": "Data protection policy", "def": "A CloudWatch Logs setting that detects and masks sensitive data in log events." }
          ],
          "examTips": [
            "Automatic rotation of database credentials → Secrets Manager.",
            "Lowest-cost store for config and some encrypted values → Parameter Store SecureString (standard tier).",
            "Lambda calls Secrets Manager on every invocation and is slow or throttled → cache in init code or use the Parameters and Secrets Lambda Extension.",
            "PII appearing in CloudWatch Logs → data protection policy to mask it; PII in S3 → Macie to find it."
          ],
          "sources": [
            { "title": "AWS Secrets Manager User Guide", "url": "https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html" },
            { "title": "AWS Systems Manager User Guide: Parameter Store", "url": "https://docs.aws.amazon.com/systems-manager/latest/userguide/systems-manager-parameter-store.html" }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d2-q1", "skill": "2.1.1", "type": "single", "difficulty": "easy",
      "question": "A developer is deploying a Python application to Amazon EC2 that writes files to an S3 bucket. The current code reads an access key and secret key from a config file in the repository. What is the most secure way to give the application access?",
      "options": [
        "Move the keys into EC2 user data so they are not in the repository.",
        "Store the keys as environment variables on the instance.",
        "Attach an IAM role with S3 write permissions to the instance through an instance profile and remove the keys.",
        "Encrypt the config file with a KMS key and decrypt it at startup."
      ],
      "answer": [2],
      "explanation": "An instance profile gives the instance a role, and the SDK automatically picks up short-lived credentials from the instance metadata service. The other options still rely on long-term access keys that can leak and never expire on their own, even if they are moved or encrypted."
    },
    {
      "id": "d2-q2", "skill": "2.1.1", "type": "single", "difficulty": "medium",
      "question": "An IAM role used by a Lambda function has a policy allowing dynamodb:* on all tables. The same role also has a policy with a Deny on dynamodb:DeleteTable for all resources. A developer's code calls DeleteTable. What happens?",
      "options": [
        "The call succeeds because the wildcard Allow is more specific about the service.",
        "The call is denied because an explicit Deny always overrides an Allow.",
        "The call succeeds only if the table has a resource-based policy allowing it.",
        "The result depends on which policy was attached to the role first."
      ],
      "answer": [1],
      "explanation": "IAM policy evaluation always gives an explicit Deny priority over any Allow, regardless of order or specificity. Attachment order has no effect, and a resource-based policy cannot override an explicit Deny either."
    },
    {
      "id": "d2-q3", "skill": "2.1.2", "type": "single", "difficulty": "easy",
      "question": "A startup is building a mobile game. Players must be able to sign up and sign in with email or their Google account, and the backend REST API in API Gateway must only accept signed-in players. Which solution needs the least custom code?",
      "options": [
        "Create IAM users for each player and use IAM authorization on the API.",
        "Write a Lambda authorizer that checks a password table in DynamoDB.",
        "Use a Cognito identity pool with unauthenticated access enabled.",
        "Use a Cognito user pool with Google federation and a Cognito user pool authorizer on the API."
      ],
      "answer": [3],
      "explanation": "A Cognito user pool handles sign-up, sign-in and social federation, and the built-in Cognito user pool authorizer validates its tokens on a REST API with no code. An identity pool hands out AWS credentials rather than signing users in, and IAM users per player or a hand-written password check are insecure and hard to scale."
    },
    {
      "id": "d2-q4", "skill": "2.1.2", "type": "multi", "difficulty": "medium",
      "question": "A company exposes a REST API through API Gateway. Partners send a custom bearer token issued by a third-party identity provider. Some requests also need the partner ID from a query string to make the decision. Which configurations are valid? (Choose two.)",
      "options": [
        "A Lambda authorizer of type REQUEST that reads the Authorization header and the query string.",
        "A Cognito user pool authorizer configured with the third-party provider's signing key.",
        "A Lambda authorizer of type TOKEN for routes that only need the bearer token.",
        "IAM authorization with the partner token sent as the SigV4 signature.",
        "An API key in a usage plan, used as the only authentication method."
      ],
      "answer": [0, 2],
      "explanation": "Lambda authorizers run custom logic: the TOKEN type receives a single header token, and the REQUEST type can read headers, query strings and other request data together. A Cognito authorizer only validates tokens from a Cognito user pool, IAM authorization needs AWS-signed requests, and API keys are for metering and throttling, not for authentication."
    },
    {
      "id": "d2-q5", "skill": "2.2.1", "type": "single", "difficulty": "medium",
      "question": "A developer needs to encrypt 200 MB video files in an application before storing them, using a customer managed KMS key. Which approach should the code use?",
      "options": [
        "Call GenerateDataKey, encrypt the file locally with the plaintext data key, and store the encrypted data key with the file.",
        "Split each file into 4 KB chunks and call the KMS Encrypt API on each chunk.",
        "Call the KMS Encrypt API once with the whole file in the request body.",
        "Export the KMS key material and use it directly in the application."
      ],
      "answer": [0],
      "explanation": "Envelope encryption with GenerateDataKey is the intended pattern for data larger than 4 KB: data is encrypted locally and only the small data key goes to KMS. Calling Encrypt per 4 KB chunk would be very slow and quickly hit KMS request quotas, and KMS key material cannot be exported."
    },
    {
      "id": "d2-q6", "skill": "2.2.1", "type": "multi", "difficulty": "hard",
      "question": "A high-traffic service encrypts each small record with its own data key from AWS KMS. During peaks the service receives ThrottlingException errors from KMS. Which actions reduce the problem? (Choose two.)",
      "options": [
        "Switch from a customer managed key to an AWS owned key so calls are not counted.",
        "Use data key caching in the AWS Encryption SDK so a data key is reused for many records.",
        "Enable automatic key rotation on the KMS key.",
        "Add a larger encryption context to each request.",
        "Retry throttled calls with exponential backoff and request a KMS quota increase if needed."
      ],
      "answer": [1, 4],
      "explanation": "Data key caching cuts the number of GenerateDataKey calls, and exponential backoff plus a quota increase handles bursts that remain. Key rotation and encryption context do not change request volume, and an application cannot use an AWS owned key directly in its own KMS calls."
    },
    {
      "id": "d2-q7", "skill": "2.2.2", "type": "single", "difficulty": "medium",
      "question": "An application uploads millions of small objects per day to an S3 bucket that uses SSE-KMS with a customer managed key. The KMS bill is high and occasional uploads fail with KMS throttling. What is the simplest fix that keeps SSE-KMS?",
      "options": [
        "Switch the bucket to SSE-C and send the key with every request.",
        "Create a second KMS key and alternate between keys in the code.",
        "Enable an S3 Bucket Key for the bucket's SSE-KMS configuration.",
        "Turn off default encryption and encrypt only large objects."
      ],
      "answer": [2],
      "explanation": "An S3 Bucket Key lets S3 use a bucket-level key derived from the KMS key, which greatly reduces calls to KMS while keeping SSE-KMS. SSE-C changes the encryption model and moves key management to the developer, and dropping encryption for some objects breaks the security requirement."
    },
    {
      "id": "d2-q8", "skill": "2.2.2", "type": "single", "difficulty": "easy",
      "question": "A compliance team requires that all requests to an S3 bucket use HTTPS. How should a developer enforce this?",
      "options": [
        "Enable default encryption with SSE-S3 on the bucket.",
        "Add a bucket policy statement that denies all actions when aws:SecureTransport is false.",
        "Turn on S3 Versioning and MFA Delete.",
        "Request a public certificate in ACM and attach it to the bucket."
      ],
      "answer": [1],
      "explanation": "The aws:SecureTransport condition key is false for plain HTTP requests, so a Deny on that condition blocks them. Default encryption protects data at rest, not in transit, and ACM certificates cannot be attached directly to an S3 bucket."
    },
    {
      "id": "d2-q9", "skill": "2.3.1", "type": "single", "difficulty": "easy",
      "question": "A team stores an Amazon RDS for MySQL password for its application. Security policy requires the password to be changed automatically every 60 days without code changes. Which service should store the password?",
      "options": [
        "Systems Manager Parameter Store with a String parameter.",
        "An encrypted Lambda environment variable.",
        "A private S3 object encrypted with SSE-KMS.",
        "AWS Secrets Manager with automatic rotation enabled."
      ],
      "answer": [3],
      "explanation": "Secrets Manager has built-in automatic rotation for RDS credentials on a schedule, and the application keeps reading the current value. Parameter Store, environment variables and S3 objects have no built-in rotation, so the team would need to write and run its own rotation process."
    },
    {
      "id": "d2-q10", "skill": "2.3.1", "type": "multi", "difficulty": "medium",
      "question": "A Lambda function calls GetSecretValue on every invocation to read an API key from Secrets Manager. Latency is high and the Secrets Manager bill is growing. Which changes improve this? (Choose two.)",
      "options": [
        "Hard-code the API key in the deployment package.",
        "Increase the function timeout to 15 minutes.",
        "Use the AWS Parameters and Secrets Lambda Extension to cache the secret locally.",
        "Retrieve the secret in initialization code outside the handler and reuse it across invocations.",
        "Store the key in a plaintext environment variable instead."
      ],
      "answer": [2, 3],
      "explanation": "Both the extension's local cache and fetching the secret once in init code reduce API calls and latency while keeping the secret in Secrets Manager. Hard-coding or plaintext environment variables expose the secret, and a longer timeout does nothing about the repeated calls."
    },
    {
      "id": "d2-q11", "skill": "2.1.1", "type": "multi", "difficulty": "hard",
      "question": "An S3 bucket in account B is configured to invoke a Lambda function in account A when objects are created. The event notification setup fails with a permissions error. What should the developer configure in account A? (Choose two.)",
      "options": [
        "Add a statement to the Lambda function's resource-based policy allowing s3.amazonaws.com to invoke it, with the bucket ARN as the source.",
        "Attach lambda:InvokeFunction to the function's own execution role.",
        "Create IAM users in account A for the S3 service to use.",
        "Restrict the permission with the source account condition so only the bucket owner's account can trigger the function.",
        "Disable the function's execution role so S3 can use its own credentials."
      ],
      "answer": [0, 3],
      "explanation": "Who may invoke a Lambda function is controlled by the function's resource-based policy, so S3 must be granted lambda:InvokeFunction there, ideally scoped with the source ARN and source account. Adding invoke permission to the execution role is the common mistake, because the execution role controls what the function can call, not who can call the function."
    },
    {
      "id": "d2-q12", "skill": "2.1.2", "type": "single", "difficulty": "hard",
      "question": "A REST API uses a Lambda authorizer with result caching set to 300 seconds. The authorizer returns a policy allowing only the method ARN of the current request. Users report that after calling GET /orders, a call to GET /profile in the next few minutes returns 403. What is the best fix?",
      "options": [
        "Increase the authorizer cache TTL to 3,600 seconds.",
        "Switch the authorizer from TOKEN to REQUEST type without changing the policy.",
        "Return a 401 status code from the authorizer instead of a policy.",
        "Return a policy that allows every method and resource the user is entitled to, or turn off caching."
      ],
      "answer": [3],
      "explanation": "The cached policy is reused for the same token across the whole API, so a policy scoped only to GET /orders denies GET /profile until the cache expires. Returning a policy that covers all permitted resources (or disabling caching) fixes it, while a longer TTL makes the problem last longer."
    }
  ]
};
