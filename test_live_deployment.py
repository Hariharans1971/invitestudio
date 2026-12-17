#!/usr/bin/env python3
"""
Live deployment test script for InviteStudio.
Tests the complete user journey: signup → create → fill → health → pay → publish → guest view → RSVP.
"""
import json
import urllib.request
import urllib.error
from http.cookies import SimpleCookie
from typing import Dict, Optional, Tuple

API_BASE = "https://invitestudio-web.vercel.app/api"

def make_request(
    method: str,
    path: str,
    data: Optional[Dict] = None,
    cookies: Optional[Dict[str, str]] = None,
    expect_status: int = 200
) -> Tuple[Dict, Dict[str, str]]:
    """Make HTTP request and return (response_data, cookies)."""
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
            return response_data, response_cookies
    except urllib.error.HTTPError as e:
        error_body = e.read().decode()
        try:
            error_data = json.loads(error_body)
        except:
            error_data = {"error": error_body}
        
        if expect_status and e.code != expect_status:
            print(f"❌ Expected {expect_status}, got {e.code}")
            print(f"   Response: {error_data}")
            raise
        
        return error_data, {}

def test_complete_journey():
    """Test the complete user journey."""
    print("=" * 60)
    print("InviteStudio Live Deployment Test")
    print("=" * 60)
    
    cookies = {}
    
    # Step 1: Sign up
    print("\n1. Signing up test user...")
    email = f"test-{int(__import__('time').time())}@example.com"
    password = "TestPass123!"
    signup_data, signup_cookies = make_request(
        "POST",
        "/auth/signup",
        {"email": email, "password": password, "name": "Test User"}
    )
    cookies.update(signup_cookies)
    print(f"   [OK] Signed up: {signup_data['user']['email']}")
    
    # Step 2: Create invitation
    print("\n2. Creating invitation...")
    inv_data, _ = make_request(
        "POST",
        "/invitations",
        {"category": "wedding", "template_id": "wedding-01"},
        cookies
    )
    invitation_id = inv_data["invitation"]["id"]
    print(f"   ✅ Created invitation: {invitation_id}")
    
    # Step 3: Fill invitation content
    print("\n3. Filling invitation content...")
    content = {
        "schemaVersion": 1,
        "title": "Test Wedding Invitation",
        "category": "wedding",
        "names": {"en": "Arun & Meera", "ta": "அருண் & மீரா"},
        "familyLines": [{"en": "Son of Raman", "ta": "ராமன் மகன்"}],
        "wishesEnabled": True,
        "ceremonies": [{
            "id": "c1",
            "name": {"en": "Muhurtham", "ta": "முகூர்த்தம்"},
            "date": "2027-03-10",
            "startTime": "06:30",
            "endTime": "07:30",
            "endsNextDay": False,
            "venueId": "v1"
        }],
        "venues": [{
            "id": "v1",
            "name": {"en": "Community Hall", "ta": "கூட்டு மண்டபம்"},
            "address": "5 Gandhi Street, Chennai",
            "mapLink": "https://maps.google.com/?q=community-hall"
        }],
        "photos": [],
        "appearance": {
            "templateId": "wedding-01",
            "paletteId": "default",
            "typographyId": "default",
            "animationId": "default"
        },
        "languages": ["en", "ta"],
        "passwordHash": None,
        "rsvpDeadline": None
    }
    
    update_data, _ = make_request(
        "PATCH",
        f"/invitations/{invitation_id}",
        {"content": content},
        cookies
    )
    print(f"   ✅ Content updated: {update_data['invitation']['title']}")
    
    # Step 4: Run health check
    print("\n4. Running health check...")
    health_data, _ = make_request(
        "POST",
        f"/invitations/{invitation_id}/health",
        None,
        cookies
    )
    report = health_data["report"]
    print(f"   ✅ Health check: {report['blockingCount']} blocking, {report['warningCount']} warnings")
    print(f"   ✅ Publish eligible: {report['publishEligible']}")
    
    if not report["publishEligible"]:
        print("   ❌ Health check failed! Issues:")
        for issue in report["issues"]:
            if issue["severity"] == "blocking":
                print(f"      - {issue['ruleId']}: {issue['message']}")
        return False
    
    # Step 5: Create order
    print("\n5. Creating order...")
    order_data, _ = make_request(
        "POST",
        "/commerce/orders",
        {"invitation_id": invitation_id},
        cookies
    )
    order_id = order_data["order"]["id"]
    checkout_info = order_data["checkout"]
    print(f"   ✅ Order created: {order_id}")
    print(f"   ✅ Provider: {order_data['order']['provider']}")
    print(f"   ✅ Test mode: {order_data['test_mode']}")
    
    # Check if using mock provider
    if checkout_info.get("key_id") == "mock_test_key":
        print("   ℹ️  Using mock provider (no real Razorpay)")
        
        # Step 6a: Mock pay
        print("\n6a. Simulating mock payment...")
        mock_pay_data, _ = make_request(
            "POST",
            "/commerce/mock-pay",
            {"order_id": order_id, "outcome": "success"},
            cookies
        )
        print(f"   ✅ Mock payment simulated")
        
        # Step 7a: Verify payment
        print("\n7a. Verifying payment...")
        verify_data, _ = make_request(
            "POST",
            "/commerce/verify",
            {"order_id": order_id},
            cookies
        )
        print(f"   ✅ Payment status: {verify_data['status']}")
    else:
        print("   ⚠️  Real Razorpay provider detected")
        print(f"   ℹ️  Key ID: {checkout_info.get('key_id', 'N/A')}")
        print(f"   ℹ️  Provider Order ID: {checkout_info.get('provider_order_id', 'N/A')}")
        print("   ℹ️  Skipping payment (would require browser interaction)")
        return True
    
    # Step 8: Publish invitation
    print("\n8. Publishing invitation...")
    publish_data, _ = make_request(
        "POST",
        f"/invitations/{invitation_id}/publish",
        {"password": None},
        cookies
    )
    slug = publish_data["invitation"]["slug"]
    print(f"   ✅ Published! Slug: {slug}")
    print(f"   ✅ Invitation URL: https://invitestudio-web.vercel.app/i/{slug}")
    
    # Step 9: Test guest access
    print("\n9. Testing guest invitation access...")
    guest_data, _ = make_request(
        "GET",
        f"/guest/{slug}"
    )
    guest_inv = guest_data["invitation"]
    print(f"   ✅ Guest can view: {guest_inv['title']}")
    print(f"   ✅ Password protected: {guest_inv['passwordProtected']}")
    
    # Step 10: Test RSVP submission
    print("\n10. Testing RSVP submission...")
    rsvp_data, _ = make_request(
        "POST",
        f"/guest/{slug}/rsvp",
        {
            "mode": "family",
            "representativeName": "Lakshmi Subramanian",
            "memberNames": ["Arun", "Meera", "Child"],
            "attendeeCount": 4,
            "attendance": [{"ceremonyId": "c1", "count": 4}],
            "message": "Blessings!"
        }
    )
    submission = rsvp_data["submission"]
    token = submission["token"]
    print(f"   ✅ RSVP submitted: {submission['attendeeCount']} attendees")
    print(f"   ✅ Edit token: {token[:16]}...")
    
    # Step 11: Test token-based edit
    print("\n11. Testing RSVP edit...")
    edit_data, _ = make_request(
        "PUT",
        f"/guest/rsvp/{token}",
        {
            "mode": "family",
            "representativeName": "Lakshmi Subramanian",
            "memberNames": ["Arun", "Meera", "Child"],
            "attendeeCount": 4,
            "attendance": [{"ceremonyId": "c1", "count": 4}],
            "message": "Updated: Blessings!"
        }
    )
    print(f"   ✅ RSVP edited successfully")
    
    # Step 12: Test dashboard
    print("\n12. Testing dashboard...")
    responses_data, _ = make_request(
        "GET",
        f"/dashboard/invitations/{invitation_id}/responses",
        None,
        cookies
    )
    print(f"   ✅ Total attendees: {responses_data['totalAttendees']}")
    print(f"   ✅ Submissions: {responses_data['submissionCount']}")
    
    print("\n" + "=" * 60)
    print("✅ ALL TESTS PASSED")
    print("=" * 60)
    print(f"\nTest invitation URL: https://invitestudio-web.vercel.app/i/{slug}")
    print(f"Edit RSVP URL: https://invitestudio-web.vercel.app/r/{token}")
    
    return True

if __name__ == "__main__":
    try:
        success = test_complete_journey()
        exit(0 if success else 1)
    except Exception as e:
        print(f"\n❌ TEST FAILED: {e}")
        import traceback
        traceback.print_exc()
        exit(1)