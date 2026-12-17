# Deployment Fix Implementation Guide

**Date:** 2026-12-17  
**Priority:** CRITICAL  
**Estimated Time:** 1-2 hours

---

## Overview

This guide provides step-by-step instructions to fix the two critical deployment issues:
1. Razorpay checkout not opening
2. Published invitation links not working

Both issues are **configuration problems**, not code bugs. The backend API is fully functional.

---

## Fix 1: Razorpay Checkout Configuration

### Step 1.1: Obtain Razorpay Test Credentials

1. Go to https://dashboard.razorpay.com
2. Log in (or sign up for a test account)
3. Navigate to **Settings → API Keys**
4. Click **Generate Test Keys** (if not already generated)
5. Note down:
   - **Key ID**: `rzp_test_xxxxxxxxxxxxx` (public, safe for frontend)
   - **Key Secret**: `xxxxxxxxxxxxxxxxxxxxxxxx` (private, server-only)
   - **Webhook Secret**: Generate a webhook secret for payment confirmations

**Important:** These are TEST keys. Never use live keys in development.

### Step 1.2: Configure Vercel Environment Variables

#### Option A: If API is deployed on the same Vercel project as the frontend

1. Go to your Vercel project dashboard
2. Navigate to **Settings → Environment Variables**
3. Add the following variables (set for **Production** and **Preview** environments):

```bash
# Payment Provider
INVITESTUDIO_PAYMENT_PROVIDER=razorpay

# Razorpay Test Credentials
INVITESTUDIO_RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
INVITESTUDIO_RAZORPAY_KEY_SECRET=your_test_key_secret_here
INVITESTUDIO_RAZORPAY_WEBHOOK_SECRET=your_webhook_secret_here

# CORS Origins (add your Vercel domains)
INVITESTUDIO_CORS_ORIGINS=https://invitestudio-web.vercel.app,https://invitestudio-ds.vercel.app

# Database (if using PostgreSQL)
INVITESTUDIO_DATABASE_URL=postgresql://user:password@host:5432/invitestudio

# Secret Key (for session signing)
INVITESTUDIO_SECRET=your-random-32-character-secret-key-here
```

4. Click **Save**
5. Trigger a redeployment (see Step 1.3)

#### Option B: If API is deployed separately (Railway, Render, etc.)

1. Go to your API hosting platform dashboard
2. Add the same environment variables as above
3. Redeploy the API
4. Note the API URL (e.g., `https://api.invitestudio.com`)
5. Set this URL in the frontend Vercel project:

```bash
# In Vercel frontend project environment variables
NEXT_PUBLIC_API_BASE_URL=https://api.invitestudio.com
```

### Step 1.3: Redeploy

#### For Vercel:

**Method 1: Automatic (on git push)**
```bash
git add .
git commit -m "chore: configure Razorpay test credentials"
git push origin main
```

**Method 2: Manual (via Vercel dashboard)**
1. Go to your Vercel project
2. Click **Deployments** tab
3. Find the latest deployment
4. Click the **⋯** menu → **Redeploy**
5. Check "Use existing Build Cache" (optional, faster)
6. Click **Redeploy**

#### For Railway/Render:

Follow your platform's redeployment process. Most support:
```bash
git push origin main  # Triggers automatic deployment
```

### Step 1.4: Verify Configuration

After redeployment, verify the environment variables are set:

1. Go to Vercel dashboard → Settings → Environment Variables
2. Confirm all `INVITESTUDIO_*` variables are present
3. Check the deployment logs for any errors

### Step 1.5: Test Razorpay Checkout

1. **Create a test invitation:**
   - Go to https://invitestudio-web.vercel.app
   - Sign up with a test email
   - Create a wedding invitation
   - Fill in details (use the auto-fill feature)
   - Run health check (should pass)

2. **Click "Publish":**
   - Should redirect to checkout page
   - Click "Pay ₹99 & publish (test)"
   - **Razorpay checkout modal should open**

3. **Use Razorpay test card:**
   - Card Number: `4111 1111 1111 1111`
   - Expiry: Any future date (e.g., `12/28`)
   - CVV: Any 3 digits (e.g., `123`)
   - Name: Any name
   - Click "Pay"

4. **Verify success:**
   - Should see "Your invitation is live"
   - Copy the invitation link
   - Test the link in an incognito window

**Expected Result:** Razorpay checkout opens and processes the test payment successfully.

---

## Fix 2: Frontend API Configuration

### Step 2.1: Determine API Architecture

First, determine how your API is deployed:

**Question:** Is the API deployed on the same Vercel project as the frontend?

**Check:** Look at your Vercel project structure:
- If you see both `apps/web` and `apps/api` in the same project → Same Vercel project
- If the API is on a different platform (Railway, Render, etc.) → Separate deployment

### Step 2.2: Configure Based on Architecture

#### Scenario A: Same Vercel Project (Recommended)

If both frontend and API are in the same Vercel project:

1. **Verify rewrites are working:**
   ```bash
   # Test from browser console on invitestudio-web.vercel.app
   fetch('/api/health').then(r => r.json()).then(console.log)
   ```
   
   Should return: `{"ok":true,"service":"invitestudio-api"}`

2. **Do NOT set `NEXT_PUBLIC_API_BASE_URL`:**
   - The rewrites in `next.config.ts` handle API proxying
   - Browser calls go to `/api/*` which Vercel rewrites to the API
   - This avoids CORS issues

3. **Verify CORS:**
   ```bash
   # In Vercel environment variables, ensure:
   INVITESTUDIO_CORS_ORIGINS=https://invitestudio-web.vercel.app,https://invitestudio-ds.vercel.app
   ```

#### Scenario B: Separate API Deployment

If the API is deployed separately:

1. **Set the API URL in frontend:**
   ```bash
   # In Vercel frontend project environment variables
   NEXT_PUBLIC_API_BASE_URL=https://api.invitestudio.com
   ```

2. **Configure API CORS:**
   ```bash
   # In API hosting platform environment variables
   INVITESTUDIO_CORS_ORIGINS=https://invitestudio-web.vercel.app,https://invitestudio-ds.vercel.app
   ```

3. **Test API connectivity:**
   ```bash
   # From browser console on invitestudio-web.vercel.app
   fetch('https://api.invitestudio.com/api/health')
     .then(r => r.json())
     .then(console.log)
     .catch(console.error)
   ```

### Step 2.3: Verify Guest Invitation Access

1. **Create a test invitation** (if you don't have one):
   - Follow the steps from Fix 1.5
   - Note the invitation slug (e.g., `pRf3b17ZC1EQJ9pY`)

2. **Test guest API directly:**
   ```bash
   # From browser console
   fetch('/api/guest/pRf3b17ZC1EQJ9pY')
     .then(r => r.json())
     .then(data => console.log(data))
     .catch(console.error)
   ```

   Should return invitation data with `slug`, `title`, `content`, etc.

3. **Test guest page in browser:**
   - Navigate to: `https://invitestudio-web.vercel.app/i/pRf3b17ZC1EQJ9pY`
   - Open browser DevTools (F12)
   - Check **Console** tab for errors
   - Check **Network** tab for failed requests

4. **Expected behavior:**
   - Page loads without errors
   - Envelope animation appears
   - Clicking "Open invitation" shows the card
   - No 404 errors in Network tab
   - No CORS errors in Console

### Step 2.4: Debug Common Issues

#### Issue: "404 Not Found" on guest page

**Check:**
1. Is the invitation actually published? (Check dashboard)
2. Does the invitation have a slug? (Check dashboard)
3. Does the API return 200 for `/api/guest/{slug}`?

**Fix:**
```bash
# Test API directly
curl https://invitestudio-web.vercel.app/api/guest/pRf3b17ZC1EQJ9pY
```

#### Issue: "CORS error" in browser console

**Check:**
1. Is `INVITESTUDIO_CORS_ORIGINS` set correctly?
2. Does it include your Vercel domain?
3. Are you using credentials in the request?

**Fix:**
```bash
# In Vercel environment variables
INVITESTUDIO_CORS_ORIGINS=https://invitestudio-web.vercel.app,https://invitestudio-ds.vercel.app
```

#### Issue: "API not reachable" or "Network error"

**Check:**
1. Is the API deployed and running?
2. Is `NEXT_PUBLIC_API_BASE_URL` set correctly (if separate)?
3. Are the rewrites working (if same project)?

**Fix:**
```bash
# Test API health
curl https://invitestudio-web.vercel.app/api/health
# Should return: {"ok":true,"service":"invitestudio-api"}
```

---

## Verification Checklist

After implementing both fixes, verify:

### Razorpay Checkout
- [ ] Environment variables set in Vercel
- [ ] API redeployed with new variables
- [ ] Checkout modal opens when clicking "Pay"
- [ ] Test card works (`4111 1111 1111 1111`)
- [ ] Payment succeeds
- [ ] Invitation publishes after payment
- [ ] Invoice is generated

### Invitation Links
- [ ] Can create and publish invitation
- [ ] Invitation link is displayed after publishing
- [ ] Link opens in new incognito window
- [ ] Guest page loads without errors
- [ ] No CORS errors in console
- [ ] No 404 errors in network tab
- [ ] Envelope animation works
- [ ] Can view invitation content
- [ ] Can submit RSVP
- [ ] Can edit RSVP via token

### End-to-End Journey
- [ ] Sign up works
- [ ] Create invitation works
- [ ] Fill content works
- [ ] Health check works
- [ ] Publish works (with Razorpay)
- [ ] Guest access works
- [ ] RSVP works
- [ ] Dashboard shows responses

---

## Troubleshooting

### Problem: Razorpay checkout still not opening after configuration

**Debug Steps:**
1. Check browser console for errors
2. Check network tab for `/api/commerce/orders` request
3. Verify response contains `checkout.key_id` starting with `rzp_test_`
4. Check if Razorpay script loads: `https://checkout.razorpay.com/v1/checkout.js`

**Fix:**
```bash
# Verify environment variables are set
# In Vercel dashboard → Settings → Environment Variables
# Should see:
# INVITESTUDIO_PAYMENT_PROVIDER=razorpay
# INVITESTUDIO_RAZORPAY_KEY_ID=rzp_test_...
# INVITESTUDIO_RAZORPAY_KEY_SECRET=...
```

### Problem: Invitation link shows "not found"

**Debug Steps:**
1. Check if invitation is published (dashboard)
2. Check if invitation has a slug (dashboard)
3. Test API directly: `curl /api/guest/{slug}`
4. Check browser console for errors
5. Check network tab for failed requests

**Fix:**
```bash
# Verify invitation is published
# In database or via API:
curl https://invitestudio-web.vercel.app/api/invitations/{invitation_id} \
  -H "Cookie: your_session_cookie"
# Should show: "status": "published", "slug": "..."
```

### Problem: CORS errors persist

**Debug Steps:**
1. Check `INVITESTUDIO_CORS_ORIGINS` environment variable
2. Verify it includes your exact Vercel domain
3. Check if preflight OPTIONS requests are allowed
4. Test CORS from browser console

**Fix:**
```bash
# Ensure CORS origins are correct
INVITESTUDIO_CORS_ORIGINS=https://invitestudio-web.vercel.app,https://invitestudio-ds.vercel.app

# Note: No trailing slash, exact domain match
```

### Problem: API not reachable from frontend

**Debug Steps:**
1. Test API health endpoint directly
2. Check if API is deployed and running
3. Verify `NEXT_PUBLIC_API_BASE_URL` (if separate)
4. Check rewrites (if same project)

**Fix:**
```bash
# Test API health
curl https://invitestudio-web.vercel.app/api/health
# Should return: {"ok":true,"service":"invitestudio-api"}

# If separate API, test API URL directly
curl https://api.invitestudio.com/api/health
```

---

## Rollback Plan

If issues persist after configuration changes:

1. **Revert to mock provider** (for development):
   ```bash
   INVITESTUDIO_PAYMENT_PROVIDER=mock
   ```

2. **Use local development:**
   ```bash
   # Terminal 1: API
   cd apps/api
   uv run uvicorn app.main:app --port 8000
   
   # Terminal 2: Web
   pnpm --filter @invitestudio/web dev
   ```

3. **Contact support:**
   - Provide error logs from browser console
   - Provide network tab screenshots
   - Provide API response data

---

## Success Criteria

Both fixes are successful when:

1. ✅ Razorpay checkout modal opens on "Pay" button click
2. ✅ Test payment completes successfully
3. ✅ Invitation publishes after payment
4. ✅ Invitation link opens in new window/incognito
5. ✅ Guest can view invitation without errors
6. ✅ Guest can submit RSVP
7. ✅ Host dashboard shows responses
8. ✅ No console errors
9. ✅ No network errors
10. ✅ No CORS errors

---

## Next Steps After Fix

Once both issues are resolved:

1. **Run full E2E test:**
   ```bash
   cd apps/api
   $env:PYTHONIOENCODING="utf-8"
   python ../../test_live_deployment.py
   ```

2. **Manual UI testing:**
   - Test complete journey through UI
   - Test on mobile devices
   - Test on different browsers
   - Test with password-protected invitations

3. **Monitor logs:**
   - Check Vercel function logs
   - Check API logs
   - Monitor for errors

4. **Performance testing:**
   - Run Lighthouse audits
   - Check page load times
   - Verify guest pages are lightweight

5. **Security audit:**
   - Verify no secrets in frontend code
   - Check authorization on all endpoints
   - Verify CORS is properly configured

---

## Support

If you encounter issues after following this guide:

1. Check the diagnostic report: `docs/audit/deployment-diagnostic-report.md`
2. Review the test output from `test_live_deployment.py`
3. Check browser console and network tab
4. Verify all environment variables are set correctly
5. Ensure API has been redeployed after configuration changes

---

*Implementation guide created 2026-12-17. Follow steps in order for best results.*