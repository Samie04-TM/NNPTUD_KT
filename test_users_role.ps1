$t=(Get-Date).ToString('yyyyMMddHHmmss')
$roleBody = @{ name = "tester_$t"; description="role for tests" } | ConvertTo-Json
$role = Invoke-RestMethod -Method Post -Uri http://localhost:3000/roles -ContentType 'application/json' -Body $roleBody
$roleId=$role._id; Write-Output "roleId: $roleId"
$userBody = @{ username = "user_$t"; password="Secret123!"; email="user_$t@example.com"; role=$roleId } | ConvertTo-Json
$user = Invoke-RestMethod -Method Post -Uri http://localhost:3000/users -ContentType 'application/json' -Body $userBody
$userId=$user._id; Write-Output "created user: $($user | ConvertTo-Json -Depth 5)"
$all = Invoke-RestMethod -Uri "http://localhost:3000/users?username=user_$t"; Write-Output "GET by username: $($all | ConvertTo-Json -Depth 5)"
$byid = Invoke-RestMethod -Uri "http://localhost:3000/users/$userId"; Write-Output "GET by id: $($byid | ConvertTo-Json -Depth 5)"
$enableBody = @{ email=$user.email; username=$user.username } | ConvertTo-Json
$en = Invoke-RestMethod -Method Post -Uri http://localhost:3000/users/enable -ContentType 'application/json' -Body $enableBody; Write-Output "Enable: $($en | ConvertTo-Json -Depth 5)"
$dis = Invoke-RestMethod -Method Post -Uri http://localhost:3000/users/disable -ContentType 'application/json' -Body $enableBody; Write-Output "Disable: $($dis | ConvertTo-Json -Depth 5)"
$updBody = @{ fullName="Updated Name"; password="NewPass123!" } | ConvertTo-Json
$upd = Invoke-RestMethod -Method Put -Uri "http://localhost:3000/users/$userId" -ContentType 'application/json' -Body $updBody; Write-Output "Update: $($upd | ConvertTo-Json -Depth 5)"
$usersByRole = Invoke-RestMethod -Uri "http://localhost:3000/roles/$roleId/users"; Write-Output "Users by role: $($usersByRole | ConvertTo-Json -Depth 5)"
$del = Invoke-RestMethod -Method Delete -Uri "http://localhost:3000/users/$userId"; Write-Output "Delete: $($del | ConvertTo-Json -Depth 5)"
try { Invoke-RestMethod -Uri "http://localhost:3000/users/$userId" -ErrorAction Stop | Out-Null; Write-Output "GET after delete: user still exists (unexpected)" } catch { Write-Output "GET after delete: user not found (expected)" }