$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$results = [System.Collections.Generic.List[object]]::new()

function Get-RepoPath {
    param([Parameter(Mandatory = $true)][string]$RelativePath)
    return Join-Path $root $RelativePath
}

function Read-RepoText {
    param([Parameter(Mandatory = $true)][string]$RelativePath)
    return Get-Content -LiteralPath (Get-RepoPath $RelativePath) -Raw
}

function Assert-Condition {
    param(
        [Parameter(Mandatory = $true)][bool]$Condition,
        [Parameter(Mandatory = $true)][string]$Message
    )
    if (-not $Condition) {
        throw $Message
    }
}

function Invoke-RepositoryCheck {
    param(
        [Parameter(Mandatory = $true)][string]$Name,
        [Parameter(Mandatory = $true)][scriptblock]$Check
    )

    try {
        & $Check | Out-Null
        $results.Add([pscustomobject]@{ name = $Name; status = 'PASS'; detail = 'Repository check passed' })
        Write-Output "PASS  $Name"
    }
    catch {
        $detail = $_.Exception.Message
        $results.Add([pscustomobject]@{ name = $Name; status = 'FAIL'; detail = $detail })
        Write-Output "FAIL  $Name :: $detail"
    }
}

$requiredFiles = @(
    'AGENTS.md',
    'PROJECT_BRIEF.md',
    'PROJECT_STATUS.md',
    '.gitignore',
    'opencode.json',
    'config/model-policy.yaml',
    'config/permission-matrix.yaml',
    'tasks/roadmap.md',
    'tasks/schemas/task-frontmatter.md',
    'tasks/blocked/BOOTSTRAP-001.md',
    'tasks/evidence/README.md',
    'docs/policies/source-and-licensing.md',
    'docs/policies/dependency-governance.md',
    'docs/policies/secrets.md',
    'docs/policies/git-and-worktrees.md',
    'docs/policies/verification-and-escalation.md',
    'docs/research/agent-skills-installation.md',
    'docs/superpowers/specs/2026-09-18-agentic-opencode-bootstrap-design.md',
    'docs/superpowers/plans/2026-09-18-agentic-opencode-bootstrap.md'
)

Invoke-RepositoryCheck 'required repository files' {
    foreach ($file in $requiredFiles) {
        Assert-Condition (Test-Path -LiteralPath (Get-RepoPath $file) -PathType Leaf) "Missing file: $file"
    }
}

Invoke-RepositoryCheck 'OpenCode JSON configuration' {
    $config = Read-RepoText 'opencode.json' | ConvertFrom-Json
    Assert-Condition ($config.'$schema' -eq 'https://opencode.ai/config.json') 'OpenCode schema URL is incorrect'
    Assert-Condition ($config.instructions -contains 'AGENTS.md') 'AGENTS.md is not configured as an instruction'
    Assert-Condition ($config.instructions -contains 'PROJECT_STATUS.md') 'PROJECT_STATUS.md is not configured as an instruction'
    Assert-Condition ($config.default_agent -eq 'orchestrator') 'Orchestrator is not the default agent'
    Assert-Condition ($config.subagent_depth -eq 1) 'Subagent depth is not explicitly limited to one'
    Assert-Condition ($config.permission.task -eq 'deny') 'Global task permission is not denied'
    Assert-Condition ($config.permission.external_directory -eq 'deny') 'External directory permission is not denied'
    Assert-Condition ($config.permission.edit.'*' -eq 'allow') 'Routine edit permission is not allowed by default'
    Assert-Condition ($config.permission.bash.'*' -eq 'allow') 'Routine bash permission is not allowed by default'
    Assert-Condition ($config.permission.bash.'git push*' -eq 'ask') 'Git push is not human-gated'
    Assert-Condition ($config.permission.bash.'npm publish*' -eq 'deny') 'Package publishing is not denied'
    Assert-Condition ($config.permission.webfetch -eq 'allow') 'Web fetching is not allowed without approval'
    Assert-Condition ($config.permission.websearch -eq 'allow') 'Web searching is not allowed without approval'
    Assert-Condition ($config.model -eq 'openai/gpt-5.6-luna' -and $config.small_model -eq 'openai/gpt-5.6-luna') 'Luna defaults required'
    Assert-Condition ($null -eq $config.provider) 'A guessed provider or credential configuration was added'
}

$roles = @(
    'orchestrator',
    'researcher',
    'implementer',
    'reviewer',
    'hardware-test-planner',
    'senior-engineer',
    'principal-escalation'
)

$expectedModels = @{
    'orchestrator' = 'openai/gpt-5.6-luna'
    'researcher' = 'openai/gpt-5.6-luna'
    'implementer' = 'openai/gpt-5.6-luna'
    'reviewer' = 'openai/gpt-5.6-luna'
    'hardware-test-planner' = 'openai/gpt-5.6-luna'
    'senior-engineer' = 'openai/gpt-5.6-sol'
    'principal-escalation' = 'openai/gpt-6-astra'
}

Invoke-RepositoryCheck 'agent role files and resolved model state' {
    $policy = Read-RepoText 'config/model-policy.yaml'
    Assert-Condition ($policy -match '(?m)^status:\s*RESOLVED\r?$') 'Model policy is not resolved'
    foreach ($role in $roles) {
        $text = Read-RepoText ".opencode/agents/$role.md"
        Assert-Condition ($text.StartsWith('---')) "Missing frontmatter: $role"
        Assert-Condition ($text -match '(?m)^description:\s*.+\r?$') "Missing description: $role"
        Assert-Condition ($text -match '(?m)^mode:\s*(primary|subagent)\r?$') "Invalid mode: $role"
        $model = $expectedModels[$role]
        Assert-Condition ($text -match [regex]::Escape("model: $model")) "Incorrect model binding: $role"
        Assert-Condition ($text -match 'Model resolution status: RESOLVED') "Missing resolved model status: $role"
        Assert-Condition ($policy -match [regex]::Escape("exact_id: $model")) "Model policy mapping is missing: $role"
    }
}

Invoke-RepositoryCheck 'agent modes and hidden emergency role' {
    $orchestrator = Read-RepoText '.opencode/agents/orchestrator.md'
    $principal = Read-RepoText '.opencode/agents/principal-escalation.md'
    Assert-Condition ($orchestrator -match '(?m)^mode: primary\r?$') 'Orchestrator is not primary'
    Assert-Condition ($principal -match '(?m)^mode: subagent\r?$') 'Principal escalation is not a subagent'
    Assert-Condition ($principal.Contains('disable: true') -and $orchestrator.Contains('"principal-escalation": deny')) 'Emergency escalation must be disabled'
    Assert-Condition ($principal -match '(?m)^hidden: true\r?$') 'Principal escalation is not hidden'
}

Invoke-RepositoryCheck 'one-level delegation allowlist' {
    $orchestrator = Read-RepoText '.opencode/agents/orchestrator.md'
    Assert-Condition ($orchestrator -match '(?m)^    "\*": deny\r?$') 'Orchestrator task wildcard is not denied'
    foreach ($role in @('researcher', 'implementer', 'reviewer', 'hardware-test-planner', 'senior-engineer')) {
        Assert-Condition ($orchestrator -match [regex]::Escape("    `"$role`": allow")) "Orchestrator cannot allow $role"
    }
    foreach ($role in $roles | Where-Object { $_ -ne 'orchestrator' }) {
        $text = Read-RepoText ".opencode/agents/$role.md"
        Assert-Condition ($text -match '(?m)^  task: deny\r?$') "$role can invoke subagents"
    }
}

Invoke-RepositoryCheck 'role edit boundaries' {
    $reviewer = Read-RepoText '.opencode/agents/reviewer.md'
    $researcher = Read-RepoText '.opencode/agents/researcher.md'
    $implementer = Read-RepoText '.opencode/agents/implementer.md'
    $principal = Read-RepoText '.opencode/agents/principal-escalation.md'
    $senior = Read-RepoText '.opencode/agents/senior-engineer.md'
    Assert-Condition ($reviewer -match '(?m)^  edit: deny\r?$') 'Reviewer edit permission is not denied'
    Assert-Condition ($researcher -match '(?m)^    "\*": deny\r?$' -and $researcher -match 'docs/research/\*\*') 'Researcher edit boundary is missing'
    Assert-Condition ($implementer -match '(?m)^    "\.opencode/\*\*": deny\r?$' -and $implementer -match '(?m)^    "config/\*\*": deny\r?$') 'Implementer protected-file boundary is missing'
    Assert-Condition ($principal -match '(?m)^  edit: deny\r?$') 'Principal escalation edit permission is not denied'
    Assert-Condition ($reviewer -match '(?m)^    "\*": deny\r?$') 'Reviewer shell wildcard is not denied'
    Assert-Condition ($senior -match '(?m)^    "\*": deny\r?$') 'Senior shell wildcard is not denied'
    foreach ($role in @('orchestrator', 'implementer', 'reviewer', 'senior-engineer')) {
        $text = Read-RepoText ".opencode/agents/$role.md"
        Assert-Condition ($text -notmatch '(?m)^  bash:\s*ask\r?$') "Routine bash remains approval-gated: $role"
    }
}

Invoke-RepositoryCheck 'project command files' {
    foreach ($command in @('continue', 'status', 'hardware-result', 'review-status')) {
        $text = Read-RepoText ".opencode/commands/$command.md"
        Assert-Condition ($text.StartsWith('---')) "Missing command frontmatter: $command"
        Assert-Condition ($text -match '(?m)^description:\s*.+\r?$') "Missing command description: $command"
        Assert-Condition ($text -match '(?m)^agent: orchestrator\r?$') "Command is not routed to orchestrator: $command"
    }
    Assert-Condition ((Read-RepoText '.opencode/commands/continue.md') -match '\$ARGUMENTS') 'Continue does not accept optional context'
    Assert-Condition ((Read-RepoText '.opencode/commands/hardware-result.md') -match 'UNKNOWN') 'Hardware result does not preserve unknown fields'
}

Invoke-RepositoryCheck 'structured task state' {
    $taskRelativePath = if (Test-Path -LiteralPath (Get-RepoPath 'tasks/active/BOOTSTRAP-001.md')) {
        'tasks/active/BOOTSTRAP-001.md'
    }
    elseif (Test-Path -LiteralPath (Get-RepoPath 'tasks/blocked/BOOTSTRAP-001.md')) {
        'tasks/blocked/BOOTSTRAP-001.md'
    }
    else {
        throw 'No active or blocked bootstrap task record exists'
    }
    $task = Read-RepoText $taskRelativePath
    foreach ($field in @('id:', 'title:', 'milestone:', 'status:', 'priority:', 'owner:', 'branch:', 'worktree:', 'dependencies:', 'objective:', 'acceptance_criteria:', 'in_scope:', 'out_of_scope:', 'authoritative_documents:', 'risks:', 'verification_requirements:', 'hardware_validation_requirement:', 'review_status:', 'verification_status:', 'created:', 'updated:')) {
        Assert-Condition ($task -match [regex]::Escape($field)) "Task field missing: $field"
    }
    Assert-Condition ($task -match '(?m)^status: (IN_PROGRESS|VERIFICATION|BLOCKED|DONE)\r?$') 'Bootstrap task is not in an active verification state'
    Assert-Condition ((Read-RepoText 'tasks/roadmap.md') -match 'TODO.*READY.*CLAIMED.*IN_PROGRESS.*IMPLEMENTED.*REVIEW.*CHANGES_REQUIRED.*VERIFICATION.*DONE') 'Task lifecycle states are incomplete'
    Assert-Condition ((Read-RepoText 'tasks/evidence/README.md') -match 'HARDWARE-VERIFIED') 'Hardware evidence semantics are missing'
}

Invoke-RepositoryCheck 'policy and secret protections' {
    $gitignore = Read-RepoText '.gitignore'
    foreach ($pattern in @('.env', '*.jks', '*.keystore', 'service-account', 'token', 'secret')) {
        Assert-Condition ($gitignore -match [regex]::Escape($pattern)) "Secret ignore pattern missing: $pattern"
    }
    foreach ($policy in @('docs/policies/source-and-licensing.md', 'docs/policies/dependency-governance.md', 'docs/policies/git-and-worktrees.md', 'docs/policies/verification-and-escalation.md')) {
        Assert-Condition (Test-Path -LiteralPath (Get-RepoPath $policy) -PathType Leaf) "Policy missing: $policy"
    }
}

Invoke-RepositoryCheck 'project-local skills and provenance' {
    $skillDirs = @(Get-ChildItem -LiteralPath (Get-RepoPath '.opencode/skills') -Directory)
    Assert-Condition ($skillDirs.Count -eq 25) "Expected 25 project-local skills, found $($skillDirs.Count)"
    foreach ($dir in $skillDirs) {
        $skillPath = Join-Path $dir.FullName 'SKILL.md'
        Assert-Condition (Test-Path -LiteralPath $skillPath -PathType Leaf) "Missing SKILL.md: $($dir.Name)"
        $skillText = Get-Content -LiteralPath $skillPath -Raw
        $name = [regex]::Match($skillText, '(?m)^name:\s*(.+)\r?$')
        $description = [regex]::Match($skillText, '(?m)^description:\s*(.+)\r?$')
        Assert-Condition ($name.Success -and $name.Groups[1].Value.Trim() -eq $dir.Name) "Skill name mismatch: $($dir.Name)"
        Assert-Condition $description.Success "Skill description missing: $($dir.Name)"
    }
    Assert-Condition (-not (Test-Path -LiteralPath (Get-RepoPath '.opencode/skills/AGENTS.md'))) 'Upstream AGENTS.md was copied'
    Assert-Condition ((Read-RepoText 'docs/research/agent-skills-installation.md') -match 'c004a74784a08295d52749b04cda634125b9a581') 'Skill provenance commit is missing'
}

Invoke-RepositoryCheck 'approved foundation scaffold and signing hygiene' {
    foreach ($path in @('package.json', 'android', 'ios')) {
        Assert-Condition (Test-Path -LiteralPath (Get-RepoPath $path)) "Approved foundation scaffold is missing: $path"
    }
    $credentialExtensions = @('.pem', '.p12', '.pfx', '.jks', '.keystore')
    $approvedTemplateSigningPath = [System.IO.Path]::GetFullPath((Get-RepoPath 'android/app/debug.keystore'))
    $credentialFiles = @(Get-ChildItem -LiteralPath $root -Recurse -File -Force -ErrorAction SilentlyContinue | Where-Object {
        ($credentialExtensions -contains $_.Extension.ToLowerInvariant()) -and
        ([System.IO.Path]::GetFullPath($_.FullName) -ne $approvedTemplateSigningPath)
    })
    Assert-Condition ($credentialFiles.Count -eq 0) 'Credential or signing file exists'
}

$opencode = Get-Command opencode -ErrorAction SilentlyContinue
if ($null -eq $opencode) {
    Write-Output 'MANUAL  OpenCode runtime inspection :: opencode executable is not installed; run opencode agent list and opencode debug agent after installation.'
    $manualModelStatus = 'MODEL_UNAVAILABLE'
}
else {
    Write-Output "MANUAL  OpenCode runtime inspection :: executable found at $($opencode.Source); verify agent discovery and effective model bindings with opencode debug agent."
    $manualModelStatus = 'RUNTIME_INSPECTION_REQUIRED'
}

$failed = @($results | Where-Object { $_.status -eq 'FAIL' })
Write-Output "SUMMARY  PASS=$($results.Where({ $_.status -eq 'PASS' }).Count) FAIL=$($failed.Count) MANUAL_MODEL_STATUS=$manualModelStatus"

if ($failed.Count -gt 0) {
    exit 1
}

exit 0
