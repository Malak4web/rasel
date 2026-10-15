#!/usr/bin/env bash
# End-to-end checks for SEC-02 / SEC-03 / FIN-01 against a running server.
# Usage: DB_CONNECTION=sqlite DB_DATABASE=<e2e db> BASE=http://127.0.0.1:8010/api/v1 bash tests/e2e/booking_wallet.sh
set -u
BASE=${BASE:-http://127.0.0.1:8010/api/v1}
H=(-H "Accept: application/json" -H "Content-Type: application/json")
tinker() { php artisan tinker --execute="$1" 2>/dev/null; }
fail=0; check() { if [ "$2" = "$3" ]; then echo "PASS  $1 ($2)"; else echo "FAIL  $1: got '$2' expected '$3'"; fail=1; fi; }

AGENT_ID=$(tinker 'echo App\Models\B2bAgent::where("agent_code","AGT-901")->value("id");')
SLUG=$(tinker 'echo App\Models\Package::first()->slug;')
tinker 'App\Models\B2bAgent::where("agent_code","AGT-901")->update(["wallet_balance_kwd"=>1450]);' >/dev/null

echo "== SEC-02: anonymous wallet drain (original exploit)"
code=$(curl -s -o /dev/null -w "%{http_code}" "${H[@]}" -d "{\"customer_name\":\"x\",\"customer_phone\":\"1\",\"package_id\":\"$SLUG\",\"guests_count\":10,\"b2b_agent_id\":$AGENT_ID,\"is_b2b\":true,\"payment_method\":\"wallet\"}" "$BASE/bookings")
check "anonymous wallet booking status" "$code" "403"
check "AGT-901 balance after attack" "$(tinker 'echo App\Models\B2bAgent::where("agent_code","AGT-901")->value("wallet_balance_kwd");')" "1450.000"

echo "== SEC-03: zero price + confirmed status from client"
# curl on Windows mangles non-ASCII argv, so the Arabic payload goes through a file.
PAYLOAD=$(mktemp); php -r 'echo json_encode(["customer_name"=>"x","customer_phone"=>"1","package_id"=>$argv[1],"guests_count"=>10,"total_price_kwd"=>0,"status"=>"مؤكد","payment_status"=>"مدفوع"]);' "$SLUG" > "$PAYLOAD"
body=$(curl -s "${H[@]}" --data-binary @"$PAYLOAD" "$BASE/bookings"); rm -f "$PAYLOAD"
price=$(echo "$body" | php -r '$j=json_decode(stream_get_contents(STDIN),true); echo $j["data"]["total_price_kwd"]>0?"catalog":"zero";')
status=$(echo "$body" | php -r '$j=json_decode(stream_get_contents(STDIN),true); echo $j["data"]["status"];')
check "price comes from catalog" "$price" "catalog"
check "status forced to pending" "$status" "قيد المراجعة"

echo "== FIN-01: 8 parallel wallet bookings, balance covers only one"
tinker '$u=App\Models\User::firstOrNew(["email"=>"e2e-agent@test.local"]); $u->fill(["name"=>"e2e","role"=>"customer","agent_id"=>App\Models\B2bAgent::where("agent_code","AGT-901")->value("id"),"active"=>true,"password"=>Hash::make("E2e-Pass-123")])->save();' >/dev/null
TOKEN=$(curl -s "${H[@]}" -d '{"email":"e2e-agent@test.local","password":"E2e-Pass-123"}' "$BASE/auth/login" | php -r 'echo json_decode(stream_get_contents(STDIN),true)["token"] ?? "";')
NET=$(tinker '$a=App\Models\B2bAgent::where("agent_code","AGT-901")->first(); echo round(App\Models\Package::first()->price_kwd*(1-$a->commission_rate/100),3);')
tinker "\$a=App\Models\B2bAgent::where('agent_code','AGT-901')->first(); \$a->update(['wallet_balance_kwd'=>round($NET*1.5,3)]); \$a->walletTransactions()->delete();" >/dev/null
TMP=$(mktemp -d)
for i in $(seq 1 8); do
  curl -s -o "$TMP/$i.json" "${H[@]}" -H "Authorization: Bearer $TOKEN" -d "{\"customer_name\":\"race $i\",\"customer_phone\":\"1\",\"package_id\":\"$SLUG\",\"guests_count\":1,\"payment_method\":\"wallet\"}" "$BASE/customer/bookings" &
done
wait
confirmed=$(for f in "$TMP"/*.json; do php -r 'echo (json_decode(file_get_contents($argv[1]),true)["data"]["status"] ?? "") === "مؤكد" ? "1".PHP_EOL : "";' "$f"; done | wc -l | tr -d " ")
check "bookings confirmed out of 8" "$confirmed" "1"
check "debit ledger rows" "$(tinker 'echo App\Models\B2bAgent::where("agent_code","AGT-901")->first()->walletTransactions()->where("type","debit")->count();')" "1"
check "balance = start - one net price" "$(tinker "echo number_format(App\Models\B2bAgent::where('agent_code','AGT-901')->value('wallet_balance_kwd'),3,'.','');")" "$(php -r "echo number_format(round($NET*1.5,3)-$NET,3,'.','');")"
rm -rf "$TMP"
exit $fail
