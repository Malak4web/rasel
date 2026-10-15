#!/usr/bin/env bash
# SEC-04 end-to-end: replay the original mass-assignment exploit on /b2b/register.
set -u
BASE=${BASE:-http://127.0.0.1:8010/api/v1}
tinker() { php artisan tinker --execute="$1" 2>/dev/null; }
fail=0; check() { if [ "$2" = "$3" ]; then echo "PASS  $1 ($2)"; else echo "FAIL  $1: got '$2' expected '$3'"; fail=1; fi; }
EMAIL="e2e-reg-$RANDOM@test.local"
PAYLOAD=$(mktemp)
php -r 'echo json_encode(["company_name"=>"Exploit Co","contact_person"=>"x","email"=>$argv[1],"phone"=>"1","wallet_balance_kwd"=>999999,"status"=>"معتمد","commission_rate"=>60,"password"=>"Agency-Pass-2026","password_confirmation"=>"Agency-Pass-2026"]);' "$EMAIL" > "$PAYLOAD"
code=$(curl -s -o /dev/null -w "%{http_code}" -H "Accept: application/json" -H "Content-Type: application/json" --data-binary @"$PAYLOAD" "$BASE/b2b/register"); rm -f "$PAYLOAD"
check "register status" "$code" "201"
check "wallet" "$(tinker "echo App\Models\B2bAgent::where('email','$EMAIL')->value('wallet_balance_kwd');")" "0.000"
check "status pending" "$(tinker "echo App\Models\B2bAgent::where('email','$EMAIL')->first()?->status?->value === 'pending' ? 'pending' : 'other';")" "pending"
check "commission default" "$(tinker "echo App\Models\B2bAgent::where('email','$EMAIL')->value('commission_rate');")" "10.00"
code=$(curl -s -o /dev/null -w "%{http_code}" -H "Accept: application/json" -H "Content-Type: application/json" -d "{\"email\":\"$EMAIL\",\"password\":\"Agency-Pass-2026\"}" "$BASE/auth/login")
check "new agency can log in" "$code" "200"
exit $fail
