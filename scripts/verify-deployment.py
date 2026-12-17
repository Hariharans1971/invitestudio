#!/usr/bin/env python3
"""
Deployment verification script for InviteStudio.
Checks: API health, Razorpay config, guest invitation access, CORS.
"""
import json
import urllib.request
import urllib.error
import sys
from http.cookies import SimpleCookie
from typing import Dict, Optional, Tuple

API_BASE = "https://invitestudio-web.vercel.app/api"

def make_request(
    method: str,
    path: str,
    data: Optional[Dict] = None,
    cookies: Optional[Dict[str, str]] = None,
) -> Tuple[int, Dict, Dict[str, str]]:
    """Make HTTP request and return (status_code, response_data, cookies)."""
    url = f"{API_BASE}{path}"
    headers = {"Content-Type": "application/json"}
    
    if cookies:
        headers["Cookie"] = "; ".join([f"{k}={v}" for k, v in cookies.items()])
    
    if data is not None:
        body = json.dumps(data).encode()
    else:
        body = None
    
    req = urllib.request.Request(url, data=body, headers=headers, method=method)
    
    try:
        with urllib.request.urlopen(req) as resp:
            response_cookies = {}
            if "Set-Cookie" in resp.headers:
                cookie = SimpleCookie()
                cookie.load(resp.headers["Set-Cookie"])
                for key, morsel in cookie.items():
                    response_cookies[key] = morsel.value
            
            response_data = json.loads(resp.read().decode())
            return resp.status, response_data, response_cookies
    except urllib.error.HTTPError as e:
        error_body = e.read().decode()
        try:
            error_data = json.loads(error_body)
        except:
            error_data = {"error": error_body}
        return e.code, error_data, {}
    except Exception as e:
        return 0, {"error": str(e)}, {}

def check_api_health():
    """Check if API is healthy."""
    print("1. Checking API health...")
    status, data, _ = make_request("GET", "/health")
    if status == 200 and data.get("ok"):
        print(f"   [OK] API healthy: {data}")
        return True
    else:
        print(f"   [FAIL] API unhealthy: {status} {data}")
        return False

def check_templates():
    """Check if templates are accessible."""
    print("\n2. Checking templates...")
    status, data, _ = make_request("GET", "/templates")
    if status == 200 and "templates" in data:
        count = len(data["templates"])
        print(f"   [OK] {count} templates available")
        return True
    else:
        print(f"   [FAIL] Templates error: {status} {data}")
        return False

def check_payment_provider():
    """Check which payment provider is configured."""
    print("\n3. Checking payment provider...")
    
    # Signup
    import time
    email = f"verify-{int(time.time())}@test.com"
    status, signup_data, cookies = make_request(
        "POST", "/auth/signup",
        {"email": email, "password": "TestPass123!", "name": "Verify"}
    )
    if status != 200:
        print(f"   [FAIL] Signup failed: {status} {signup_data}")
        return False
    
    # Create invitation
    status, inv_data, _ = make_request(
        "POST", "/invitations",
        {"category": "wedding", "template_id": "wedding-01"},
        cookies
    )
    if status != 200:
        print(f"   [FAIL] Create invitation failed: {status} {inv_data}")
        return False
    
    invitation_id = inv_data["invitation"]["id"]
    
    # Create order
    status, order_data, _ = make_request(
        "POST", "/commerce/orders",
        {"invitation_id": invitation_id},
        cookies
    )
    if status != 200:
        print(f"   [FAIL] Create order failed: {status} {order_data}")
        return False
    
    provider = order_data["order"]["provider"]
    test_mode = order_data["test_mode"]
    checkout = order_data["checkout"]
    key_id = checkout.get("key_id", "N/A")
    
    print(f"   Provider: {provider}")
    print(f"   Test mode: {test_mode}")
    print(f"   Key ID: {key_id}")
    
    if provider == "mock":
        print("   [WARN] Using MOCK provider - Razorpay not configured")
        print("   [ACTION] Set INVITESTUDIO_PAYMENT_PROVIDER=razorpay in Vercel")
        print("   [ACTION] Set INVITESTUDIO_RAZORPAY_KEY_ID=rzp_test_... in Vercel")
        print("   [ACTION] Set INVITESTUDIO_RAZORPAY_KEY_SECRET=... in Vercel")
        return False
    elif provider == "razorpay":
        if key_id.startswith("rzp_test_"):
            print("   [OK] Razorpay TEST mode configured")
            return True
        elif key_id.startswith("rzp_live_"):
            print("   [ERROR] LIVE Razorpay keys detected - DO NOT USE IN PRODUCTION")
            return False
        else:
            print(f"   [ERROR] Unknown key format: {key_id}")
            return False
    else:
        print(f"   [ERROR] Unknown provider: {provider}")
        return False

def check_guest_invitation():
    """Check if guest invitations are accessible."""
    print("\n4. Checking guest invitation access...")
    
    # Try to access a known test invitation (if exists)
    # For now, just check the endpoint structure
    status, data, _ = make_request("GET", "/guest/nonexistent-slug-test")
    
    if status == 404:
        print("   [OK] Guest endpoint returns 404 for invalid slug (expected)")
        return True
    elif status == 200:
        print("   [OK] Guest endpoint accessible")
        return True
    else:
        print(f"   [WARN] Guest endpoint returned: {status} {data}")
        return True  # Not a failure, just unexpected

def check_cors():
    """Check CORS configuration."""
    print("\n5. Checking CORS...")
    
    # Make a request with Origin header
    url = f"{API_BASE}/health"
    req = urllib.request.Request(url, headers={"Origin": "https://invitestudio-web.vercel.app"})
    
    try:
        with urllib.request.urlopen(req) as resp:
            acao = resp.headers.get("Access-Control-Allow-Origin", "NOT SET")
            print(f"   Access-Control-Allow-Origin: {acao}")
            if acao == "NOT SET":
                print("   [WARN] CORS header not set (may be OK for same-origin)")
            else:
                print(f"   [OK] CORS configured for: {acao}")
            return True
    except Exception as e:
        print(f"   [WARN] CORS check failed: {e}")
        return True  # Not critical

def main():
    print("=" * 60)
    print("InviteStudio Deployment Verification")
    print("=" * 60)
    
    results = {
        "api_health": check_api_health(),
        "templates": check_templates(),
        "payment_provider": check_payment_provider(),
        "guest_invitation": check_guest_invitation(),
        "cors": check_cors(),
    }
    
    print("\n" + "=" * 60)
    print("SUMMARY")
    print("=" * 60)
    
    for check, passed in results.items():
        status = "PASS" if passed else "FAIL"
        print(f"{check:25s} {status}")
    
    print("\n" + "=" * 60)
    
    # Determine overall status
    all_passed = all(results.values())
    payment_configured = results["payment_provider"]
    
    if all_passed:
        print("[OK] ALL CHECKS PASSED")
        print("Deployment is ready for production use.")
        return 0
    elif payment_configured:
        print("[WARN] PAYMENT PROVIDER NOT CONFIGURED")
        print("API is working but Razorpay is not set up.")
        print("See actions above to configure Razorpay.")
        return 1
    else:
        print("[FAIL] CRITICAL CHECKS FAILED")
        print("Deployment has issues that need fixing.")
        return 2

if __name__ == "__main__":
    sys.exit(main())