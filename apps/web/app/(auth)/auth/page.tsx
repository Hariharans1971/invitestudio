"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {Eye,EyeOff,ArrowLeft,ArrowRight} from "lucide-react";
import {motion,useReducedMotion} from "motion/react";
import { api } from "@/lib/api";
import { sanitizeRedirectPath } from "@/lib/auth-redirect";
import { useAuth } from "@/providers/AuthProvider";

type AuthMode = "login" | "signup" | "forgot" | "reset";

function AuthInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const safeNext = sanitizeRedirectPath(searchParams.get("next"), "/dashboard");
  const reason = searchParams.get("reason");
  const { status, setAuthenticatedUser } = useAuth();

  const [mode, setMode] = useState<AuthMode>(
    searchParams.get("mode") === "signup" ? "signup" : "login",
  );
  const reduced=useReducedMotion();
  const [visible,reveal]=useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [notice, setNotice] = useState<string | null>(
    reason === "session_expired" ? "Your session expired. Please sign in again." : null,
  );
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Redirect already-authenticated hosts directly to their destination
  useEffect(() => {
    if (status === "authenticated") {
      router.replace(safeNext);
    }
  }, [status, safeNext, router]);

  function switchMode(nextMode: AuthMode) {
    setError(null);
    setNotice(null);
    setPassword("");reveal(false);setResetCode("");
    setMode(nextMode);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if(loading)return;
    setLoading(true);
    try {
      if (mode === "signup") {
        const res = await api.signup(email, password, name);
        setAuthenticatedUser(res.user);
        router.replace(safeNext);
        router.refresh();
      } else if (mode === "login") {
        const res = await api.login(email, password);
        setAuthenticatedUser(res.user);
        router.replace(safeNext);
        router.refresh();
      } else if (mode === "forgot") {
        const res = await api.forgotPassword(email);
        setNotice(res.message);
        setPassword("");reveal(false);setMode("reset");
      } else {
        const res = await api.resetPassword(email, resetCode, password);
        setAuthenticatedUser(res.user);
        router.replace(safeNext);
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error && !err.message.startsWith("[") ? err.message : "Check your email and password, then try again.");
    } finally {
      setLoading(false);
    }
  }

  const titleByMode: Record<AuthMode, string> = {
    login: "Welcome back",
    signup: "Create your account",
    forgot: "Reset your password",
    reset: "Enter your reset code",
  };

  const subtitleByMode: Record<AuthMode, string> = {
    login: "Sign in to continue designing and manage your events.",
    signup: "Save drafts across devices and organise your invitations in one workspace.",
    forgot: "Enter your account email and we will send a 6-digit verification code.",
    reset: "Enter the 6-digit code sent to your email and choose a new password.",
  };

  const creating=mode==="signup";
  const credentials=mode==="login"||creating;
  return <main className="house-auth" id="main-content">
    <aside aria-hidden="true">
      <div className="auth-stack">
        {["engagement-07","wedding-09","wedding-08"].map((id,i)=><motion.img key={id} alt="" width={600} height={750} src={"/samples/"+id+".webp"}
          initial={false} animate={{rotate:reduced?[-15,14,-3][i]:[0,[-15,14,-3][i]!],x:(i===2?0:i?46:-46)+"%"}} transition={{duration:reduced?0:.8,type:"spring"}}/>)}
      </div>
    </aside>
    <section>
      <Link className="home-brand" href="/"><img alt="" src="/mark.svg" width={36} height={36}/>InviteStudio</Link>
      <div className="login-paper">
        {credentials&&<div className="auth-modes">
          {(["login","signup"] as const).map(m=><button key={m} aria-label={m==="login"&&mode==="login"?"Sign in mode":undefined} disabled={loading} aria-pressed={mode===m} onClick={()=>switchMode(m)}>{m==="login"?"Sign in":"Sign up"}</button>)}
        </div>}
        <motion.form key={mode} initial={false} animate={reduced?{}:{opacity:[.5,1],y:[9,0]}} onSubmit={handleSubmit}>
          <h1>{titleByMode[mode]}</h1>
          <p>{safeNext.startsWith("/create?transfer=")&&credentials?"Your design is waiting. Continue to your workspace to save it.":subtitleByMode[mode]}</p>
          {notice&&<p role="status">{notice}</p>}
          {creating&&<label>Your name (optional)<input id="name" value={name} maxLength={80} onChange={e=>setName(e.target.value)} autoComplete="name" placeholder="Your name"/></label>}
          <label>Email address<input id="email" type="email" placeholder="you@example.com" required maxLength={254} readOnly={mode==="reset"} value={email} onChange={e=>setEmail(e.target.value)} autoComplete={creating?"email":"username"}/></label>
          {mode==="reset"&&<label>Verification code<input id="code" required pattern="[0-9]{6}" placeholder="6 digits" maxLength={6} autoComplete="one-time-code" inputMode="numeric" value={resetCode} onChange={e=>setResetCode(e.target.value)}/></label>}
          {mode!=="forgot"&&<>
            <div className="pass-head"><label htmlFor="password">{mode==="reset"?"New password":"Password"}</label>
              {mode==="login"&&<button type="button" onClick={()=>switchMode("forgot")}>Forgot password?</button>}
            </div>
            <div className="show-password"><input id="password" type={visible?"text":"password"} placeholder={mode==="login"?"Your password":"At least 8 characters"} autoComplete={mode==="login"?"current-password":"new-password"} required minLength={mode==="login"?1:8} maxLength={128} value={password} onChange={e=>setPassword(e.target.value)}/>
              <button type="button" onClick={()=>reveal(!visible)} aria-label={visible?"Hide password":"Show password"}>{visible?<EyeOff size={19}/>:<Eye size={19}/>}</button>
            </div>
          </>}
          {error&&<p role="alert">{error}</p>}
          <button className="inv-primary" type="submit" disabled={loading||status==="loading"}>{loading?"Please wait…":creating?"Create account":mode==="login"?"Sign in":mode==="forgot"?"Send reset code":"Reset password & sign in"}<ArrowRight size={17}/></button>
          {!credentials&&<button type="button" className="back-login" onClick={()=>switchMode("login")}><ArrowLeft size={16}/> Back to sign in</button>}
        </motion.form>
      </div>
      <Link href="/showcase">Browse templates without an account ↗</Link>
    </section>
  </main>
}
export default function AuthPage() {
  return (
    <Suspense>
      <AuthInner />
    </Suspense>
  );
}
