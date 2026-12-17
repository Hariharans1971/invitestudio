#!/usr/bin/env python3
"""
Live Razorpay TEST-mode verification (backend order creation).

Runs against a LOCAL uvicorn server that loads apps/api/.env.local
(provider=razorpay). Creates a real Razorpay TEST order via the documented
Orders API, then confirms the order exists server-side by fetching it back.

Safety:
- Test-mode keys only (rzp_test_...). No money moves; no payment is captured.
- Uses a fresh synthetic user/invitation each run (timestamped email).
- Never prints the key secret.

Usage:  python scripts/verify_razorpay_live.py  (server must run on :8000)
"""
import base64
import json
import os
import sys
import time
import urllib.error
import urllib.request
from http.cookies import SimpleCookie

API = os.environ.get("VERIFY_API_BASE", "http://localhost:8000") + "/api"


def _load_local_env() -> dict:
    """Read apps/api/.env.local (git-ignored) so credentials never touch the
    command line. Process env wins if already set."""
    path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "apps", "api", ".env.local")
    values = {}
    if os.path.isfile(path):
        with open(path, encoding="utf-8") as fh:
            for line in fh:
                line = line.strip()
                if line and not line.startswith("#") and "=" in line:
                    k, v = line.split("=", 1)
                    values[k.strip()] = v.strip()
    return values


_local = _load_local_env()
# Key ID is public-by-design (Checkout key); the secret is used ONLY for the
# server-side read-back check and is never printed.
KEY_ID = os.environ.get("INVITESTUDIO_RAZORPAY_KEY_ID") or _local.get("INVITESTUDIO_RAZORPAY_KEY_ID", "")
KEY_SECRET = os.environ.get("INVITESTUDIO_RAZORPAY_KEY_SECRET") or _local.get("INVITESTUDIO_RAZORPAY_KEY_SECRET", "")


def request(method: str, path: str, data=None, cookies=None, base: str = API):
    headers = {"Content-Type": "application/json"}
    if cookies:
        headers["Cookie"] = "; ".join(f"{k}={v}" for k, v in cookies.items())
    body = json.dumps(data).encode() if data is not None else None
    req = urllib.request.Request(base + path, data=body, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            new_cookies = {}
            if "Set-Cookie" in resp.headers:
                sc = SimpleCookie()
                sc.load(resp.headers["Set-Cookie"])
                new_cookies = {k: m.value for k, m in sc.items()}
            return resp.status, json.loads(resp.read().decode()), new_cookies
    except urllib.error.HTTPError as e:
        raw = e.read().decode()
        try:
            return e.code, json.loads(raw), {}
        except Exception:
            return e.code, {"raw": raw}, {}


VALID_CONTENT = {
    "schemaVersion": 1,
    "title": "Razorpay Live Verification Wedding",
    "category": "wedding",
    "names": {"en": "Verification Arun & Meera", "ta": "சரிபார்ப்பு அருண் & மீரா"},
    "familyLines": [],
    "wishesEnabled": True,
    "ceremonies": [
        {
            "id": "c1",
            "name": {"en": "Muhurtham", "ta": "முகூர்த்தம்"},
            "date": "2027-06-15",
            "startTime": "06:30",
            "endTime": "07:30",
            "endsNextDay": False,
            "venueId": "v1",
        }
    ],
    "venues": [
        {
            "id": "v1",
            "name": {"en": "Verification Hall", "ta": "சரிபார்ப்பு மண்டபம்"},
            "address": "1 Test Street, Chennai",
            "mapLink": "https://maps.google.com/?q=test",
        }
    ],
    "photos": [],
    "appearance": {
        "templateId": "wedding-01",
        "paletteId": "default",
        "typographyId": "default",
        "animationId": "default",
    },
    "languages": ["en", "ta"],
    "passwordHash": None,
    "rsvpDeadline": None,
}


def main() -> int:
    print("=" * 64)
    print("Razorpay TEST-mode live verification (order creation)")
    print("=" * 64)

    # 0. Health
    status, data, _ = request("GET", "/health")
    assert status == 200 and data.get("ok"), f"API unhealthy: {status} {data}"
    print("[1/6] API health OK")

    # 1. Signup (fresh synthetic user)
    email = f"rz-live-{int(time.time())}@example.com"
    status, data, cookies = request(
        "POST", "/auth/signup", {"email": email, "password": "RazorPass123!", "name": "RZ Live"}
    )
    assert status == 200 and data.get("user"), f"signup failed: {status} {data}"
    print(f"[2/6] Signed up synthetic user {email}")

    # 2. Create invitation + content
    status, data, _ = request(
        "POST", "/invitations", {"category": "wedding", "template_id": "wedding-01"}, cookies
    )
    assert status == 200, f"create invitation failed: {status} {data}"
    inv_id = data["invitation"]["id"]
    status, data, _ = request("PATCH", f"/invitations/{inv_id}", {"content": VALID_CONTENT}, cookies)
    assert status == 200, f"update content failed: {status} {data}"
    print(f"[3/6] Invitation created & filled: {inv_id}")

    # 3. Health check must be publish-eligible
    status, data, _ = request("POST", f"/invitations/{inv_id}/health", None, cookies)
    assert status == 200 and data["report"]["publishEligible"], f"health failed: {data}"
    print("[4/6] Health check publish-eligible")

    # 4. Create order → MUST be a real Razorpay order now
    status, data, _ = request("POST", "/commerce/orders", {"invitation_id": inv_id}, cookies)
    if status != 200:
        print(f"[FAIL] order creation returned {status}: {json.dumps(data)[:400]}")
        return 1
    order = data["order"]
    checkout = data["checkout"]
    provider = order["provider"]
    provider_order_id = checkout.get("provider_order_id", "")
    key_id = checkout.get("key_id", "")

    checks = {
        "provider == razorpay": provider == "razorpay",
        "test_mode == True": data.get("test_mode") is True,
        "key_id starts with rzp_test_": key_id.startswith("rzp_test_"),
        "provider_order_id looks like Razorpay (order_...)": provider_order_id.startswith("order_"),
        "amount_paise == 9900": order["amountPaise"] == 9900,
        "currency == INR": order["currency"] == "INR",
        "secret NOT in response": "KEY_SECRET" not in json.dumps(data)
        and (not KEY_SECRET or KEY_SECRET not in json.dumps(data)),
    }
    print(f"[5/6] Order created: {order['reference']} provider={provider} "
          f"provider_order_id={provider_order_id}")
    failed = [name for name, ok in checks.items() if not ok]
    for name, ok in checks.items():
        print(f"      {'PASS' if ok else 'FAIL'}  {name}")

    # 5. Read the order back from Razorpay (confirms it exists provider-side)
    if KEY_ID and KEY_SECRET:
        auth = base64.b64encode(f"{KEY_ID}:{KEY_SECRET}".encode()).decode()
        req = urllib.request.Request(
            f"https://api.razorpay.com/v1/orders/{provider_order_id}",
            headers={"Authorization": f"Basic {auth}"},
        )
        try:
            with urllib.request.urlopen(req, timeout=15) as resp:
                rz = json.loads(resp.read().decode())
            ok = rz.get("id") == provider_order_id and rz.get("amount") == 9900 and rz.get("status") == "created"
            print(f"[6/6] Razorpay read-back: id={rz.get('id')} amount={rz.get('amount')} "
                  f"currency={rz.get('currency')} status={rz.get('status')} → {'PASS' if ok else 'FAIL'}")
            if not ok:
                failed.append("razorpay read-back")
        except urllib.error.HTTPError as e:
            print(f"[6/6] Razorpay read-back FAILED: HTTP {e.code}")
            failed.append("razorpay read-back")
    else:
        print("[6/6] Read-back skipped (set RAZORPAY_KEY_ID/SECRET env to enable)")

    print("=" * 64)
    if failed:
        print(f"RESULT: FAILED ({', '.join(failed)})")
        return 1
    print("RESULT: ALL CHECKS PASSED — Razorpay TEST order creation works")
    print("Note: no payment was captured; the order stays open in Razorpay test mode.")
    return 0


if __name__ == "__main__":
    sys.exit(main())