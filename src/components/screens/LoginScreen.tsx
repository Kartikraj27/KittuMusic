/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Music, 
  Smartphone, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  Waves, 
  Loader2, 
  Key, 
  CheckCircle, 
  UserPlus, 
  Sparkles, 
  HelpCircle, 
  Laptop, 
  Chrome, 
  RotateCcw,
  ArrowRight,
  Fingerprint
} from "lucide-react";
import { User } from "../../types";

interface LoginScreenProps {
  onLoginSuccess: (user: User, token?: string) => void;
}

type AuthMethod = "OTP" | "CREDENTIALS";
type OtpType = "MOBILE" | "EMAIL";
type AuthPhase = "INPUT" | "OTP_VERIFY" | "CREATE_ACCOUNT" | "FORGOT_PASSWORD" | "MFA_PROMPT";

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
  // General auth routing states
  const [authMethod, setAuthMethod] = useState<AuthMethod>("OTP");
  const [otpType, setOtpType] = useState<OtpType>("MOBILE");
  const [authPhase, setAuthPhase] = useState<AuthPhase>("INPUT");
  const [isSignUpMode, setIsSignUpMode] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Input states
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  
  // Verification states
  const [otpCode, setOtpCode] = useState("");
  const [recoveryCode, setRecoveryCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  
  // Helper storage for pending logins
  const [pendingUserPayload, setPendingUserPayload] = useState<User | null>(null);
  const [pendingUserToken, setPendingUserToken] = useState("");

  // Floating notifications simulation states
  const [activeSimulatedCode, setActiveSimulatedCode] = useState<string | null>(null);
  const [simulatedGatewayType, setSimulatedGatewayType] = useState<"SMS" | "EMAIL" | "RECOVERY" | null>(null);
  const [showBanner, setShowBanner] = useState(false);

  // --- Helpers for Simulated Banners ---
  const triggerSimulationBanner = (code: string, type: "SMS" | "EMAIL" | "RECOVERY") => {
    setActiveSimulatedCode(code);
    setSimulatedGatewayType(type);
    setShowBanner(true);
  };

  // --- OTP Flow Phase 1: Request OTP Pincode ---
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setIsLoading(true);

    const isMobile = otpType === "MOBILE";
    const endpoint = isMobile ? "/api/auth/send-otp" : "/api/auth/send-email-otp";
    const bodyPayload = isMobile ? { mobile: mobile.trim() } : { email: email.trim() };

    try {
      const resp = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyPayload),
      });
      
      const contentType = resp.headers.get("content-type");
      if (!resp.ok) {
        let serverError = `HTTP ${resp.status}`;
        try {
          if (contentType && contentType.includes("application/json")) {
            const errData = await resp.json();
            serverError = errData.error || serverError;
          } else {
            const text = await resp.text();
            if (text && text.length < 120) {
              serverError = text;
            }
          }
        } catch (_) {}
        setErrorMsg(`OTP dispatch failed: ${serverError}`);
        return;
      }

      if (!contentType || !contentType.includes("application/json")) {
        setErrorMsg("Failed to connect to backend: Response was not valid JSON. Ensure the server has booted fully.");
        return;
      }

      const data = await resp.json();

      if (data.success) {
        triggerSimulationBanner(
          data.simulatedOtp, 
          isMobile ? "SMS" : "EMAIL"
        );
        setAuthPhase("OTP_VERIFY");
      } else {
        setErrorMsg(data.error || "Failed to trigger OTP delivery script.");
      }
    } catch (err: any) {
      console.error("OTP send issue:", err);
      setErrorMsg(`Network connection failed: ${err?.message || "Could not reach authentication services."}`);
    } finally {
      setIsLoading(false);
    }
  };

  // --- OTP Flow Phase 2: Verify OTP Pincode ---
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setIsLoading(true);

    const isMobile = otpType === "MOBILE";
    const endpoint = isMobile ? "/api/auth/verify-otp" : "/api/auth/verify-email-otp";
    const bodyPayload = isMobile 
      ? { mobile: mobile.trim(), code: otpCode.trim() } 
      : { email: email.trim(), code: otpCode.trim() };

    try {
      const resp = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyPayload),
      });
      const data = await resp.json();

      if (resp.ok && data.success) {
        setShowBanner(false);
        if (data.existingUser && data.user) {
          const userObj: User = {
            username: data.user.username,
            isPremium: data.user.isPremium,
            likedSongsCount: data.user.likedSongsCount,
            mobile: data.user.mobile,
            email: data.user.email,
            mongodbId: data.user._id,
            devices: data.user.devices,
            twoFactorEnabled: data.user.twoFactorEnabled,
          };

          // Check if MFA Two Factor auth is enabled for this user account!
          if (data.user.twoFactorEnabled) {
            setPendingUserPayload(userObj);
            setPendingUserToken(data.token);
            setAuthPhase("MFA_PROMPT");
          } else {
            // Success normal login
            finalizeLogin(userObj, data.token);
          }
        } else {
          // Account verified but does not exist - push to username creator stage
          setAuthPhase("CREATE_ACCOUNT");
        }
      } else {
        setErrorMsg(data.error || "OTP verification failed. Check simulated pincode digits.");
      }
    } catch (err) {
      console.error("OTP check issue:", err);
      setErrorMsg("Failed to communicate verification state to token services.");
    } finally {
      setIsLoading(false);
    }
  };

  // --- OTP Flow Phase 3: Synchronize Account username ---
  const handleCreateMongoDBAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setIsLoading(true);

    try {
      const resp = await fetch("/api/auth/mongodb/create-account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mobile: otpType === "MOBILE" ? mobile.trim() : "",
          email: otpType === "EMAIL" ? email.trim() : "",
          username: username.trim(),
        }),
      });
      const data = await resp.json();

      if (resp.ok && data.success && data.user) {
        const userObj: User = {
          username: data.user.username,
          isPremium: data.user.isPremium,
          likedSongsCount: data.user.likedSongsCount,
          mobile: data.user.mobile,
          email: data.user.email,
          mongodbId: data.user._id,
          devices: data.user.devices,
          twoFactorEnabled: data.user.twoFactorEnabled,
        };
        finalizeLogin(userObj, data.token);
      } else {
        setErrorMsg(data.error || "MongoDB synchronizing error occurred.");
      }
    } catch (err) {
      console.error("Mongo Registration error:", err);
      setErrorMsg("Local indexing node pipeline timeout.");
    } finally {
      setIsLoading(false);
    }
  };

  // --- Password Credentials Register/Login flows ---
  const handleCredentialAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setIsLoading(true);

    const endpoint = isSignUpMode ? "/api/auth/password-register" : "/api/auth/password-login";
    const payload = isSignUpMode 
      ? { email: email.trim(), password: password.trim(), username: username.trim() }
      : { email: email.trim(), password: password.trim() };

    try {
      const resp = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await resp.json();

      if (resp.ok && data.success && data.user) {
        const userObj: User = {
          username: data.user.username,
          isPremium: data.user.isPremium,
          likedSongsCount: data.user.likedSongsCount,
          mobile: data.user.mobile,
          email: data.user.email,
          mongodbId: data.user._id,
          devices: data.user.devices,
          twoFactorEnabled: data.user.twoFactorEnabled,
        };

        if (data.user.twoFactorEnabled) {
          setPendingUserPayload(userObj);
          setPendingUserToken(data.token);
          setAuthPhase("MFA_PROMPT");
        } else {
          finalizeLogin(userObj, data.token);
        }
      } else {
        setErrorMsg(data.error || "Credentials authentication failed.");
      }
    } catch (err) {
      console.error("Credentials Auth error:", err);
      setErrorMsg("Refused connection with cluster replication node.");
    } finally {
      setIsLoading(false);
    }
  };

  // --- Forgot Password Inquiry ---
  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setIsLoading(true);

    try {
      const resp = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await resp.json();

      if (resp.ok && data.success) {
        triggerSimulationBanner(data.simulatedCode, "RECOVERY");
        setSuccessMsg("Simulated resetting authorization code generated.");
      } else {
        setErrorMsg(data.error || "Specified email profile is not registered.");
      }
    } catch (err) {
      setErrorMsg("Network failure requesting token resets.");
    } finally {
      setIsLoading(false);
    }
  };

  // --- Reset Password Verification Code submission ---
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setIsLoading(true);

    try {
      const resp = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          code: recoveryCode.trim(),
          newPassword: newPassword.trim(),
        }),
      });
      const data = await resp.json();

      if (resp.ok && data.success) {
        setShowBanner(false);
        setSuccessMsg("Security changes verified! Try log in now.");
        // reset to traditional login
        setAuthMethod("CREDENTIALS");
        setIsSignUpMode(false);
        setAuthPhase("INPUT");
        setPassword("");
        setNewPassword("");
        setRecoveryCode("");
      } else {
        setErrorMsg(data.error || "Invalid resetting verification secret key.");
      }
    } catch (err) {
      setErrorMsg("Synchronization cluster failure.");
    } finally {
      setIsLoading(false);
    }
  };

  // --- Simulated Google Sign-In Action ---
  const handleGoogleSignInSimulated = async () => {
    setErrorMsg("");
    setSuccessMsg("");
    setIsLoading(true);

    // Pick a realistic Google profile representation
    const googleMockProfile = {
      email: "kartikraj898708@gmail.com",
      name: "Kartik Raj",
      googleId: "google_account_9019283"
    };

    try {
      const resp = await fetch("/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(googleMockProfile),
      });
      const data = await resp.json();

      if (resp.ok && data.success && data.user) {
        const userObj: User = {
          username: data.user.username,
          isPremium: data.user.isPremium,
          likedSongsCount: data.user.likedSongsCount,
          mobile: data.user.mobile,
          email: data.user.email,
          mongodbId: data.user._id,
          devices: data.user.devices,
          twoFactorEnabled: data.user.twoFactorEnabled,
        };

        if (data.user.twoFactorEnabled) {
          setPendingUserPayload(userObj);
          setPendingUserToken(data.token);
          setAuthPhase("MFA_PROMPT");
        } else {
          finalizeLogin(userObj, data.token);
        }
      } else {
        setErrorMsg(data.error || "Google authentication failed.");
      }
    } catch (err) {
      setErrorMsg("Google OIDC simulation gateway timeout.");
    } finally {
      setIsLoading(false);
    }
  };

  // --- MFA Two Factor code submission ---
  const handleVerify2FACode = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg("");

    try {
      const resp = await fetch("/api/auth/2fa/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${pendingUserToken}`,
        },
        body: JSON.stringify({ code: mfaCode.trim() }),
      });
      const data = await resp.json();

      if (resp.ok && data.success) {
        if (pendingUserPayload) {
          finalizeLogin(pendingUserPayload, pendingUserToken);
        }
      } else {
        setErrorMsg(data.error || "Incorrect Two-Factor security code. Try again.");
      }
    } catch (err) {
      setErrorMsg("MFA cluster connection pipeline timed out.");
    } finally {
      setIsLoading(false);
    }
  };

  // --- Finalize Login Utility ---
  const finalizeLogin = (user: User, token?: string) => {
    if (rememberMe) {
      if (token) localStorage.setItem("remember_me_auth", "true");
    } else {
      localStorage.removeItem("remember_me_auth");
    }
    onLoginSuccess(user, token);
  };

  // --- Reset forms ---
  const resetFlow = () => {
    setAuthPhase("INPUT");
    setOtpCode("");
    setErrorMsg("");
    setSuccessMsg("");
    setShowBanner(false);
  };

  return (
    <div id="login-screen-view" className="w-full max-w-sm mx-auto flex flex-col justify-between min-h-screen py-8 text-sans relative font-sans">
      
      {/* 1. FLOATING SIMULATED VERIFICATION NOTIFIER BANNERS */}
      {showBanner && activeSimulatedCode && (
        <div className="absolute -top-4 left-0 right-0 z-50 animate-bounce">
          <div className="mx-2 p-3.5 rounded-2xl bg-neutral-950 border-2 border-green-500/50 shadow-2xl flex items-start gap-3">
            <div className="p-2 rounded-xl bg-green-500/10 text-green-400">
              <Key className="w-5 h-5 animate-pulse" />
            </div>
            <div className="flex-grow text-xs">
              <div className="flex justify-between items-center font-bold text-white mb-0.5">
                <span>
                  {simulatedGatewayType === "SMS" && "Firebase SMS Gateway"}
                  {simulatedGatewayType === "EMAIL" && "Kittu Email Node"}
                  {simulatedGatewayType === "RECOVERY" && "Reset Password Node"}
                </span>
                <span className="text-[10px] text-gray-400">Arrived just now</span>
              </div>
              <p className="text-gray-300">
                Your secure code is <strong className="text-green-450 font-mono text-sm tracking-wider">{activeSimulatedCode}</strong>. Valid for 5 minutes.
              </p>
            </div>
            <button 
              onClick={() => setShowBanner(false)}
              className="text-gray-500 hover:text-white font-black text-xs px-1 cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Brand Title Display Banner */}
      <div className="flex flex-col items-center justify-center text-center mt-6 select-none font-sans">
        <div className="flex items-center gap-2.5 mb-1.5 text-emerald-500 hover:scale-102 transition duration-300">
          <Music className="w-10 h-10 fill-emerald-500 stroke-none animate-pulse-slow" />
          <h1 className="font-display text-4xl font-black tracking-tighter text-white">
            Kittu Music
          </h1>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-[10px] text-emerald-400 font-mono font-bold tracking-wider uppercase">
          <Sparkles className="w-3 h-3 text-emerald-400" /> Secure Sandbox Gateway
        </div>
      </div>

      {/* Dynamic Multi-Step Setup Panel Container */}
      <div className="my-6 flex-grow flex flex-col justify-center">

        {/* ================= PHASE 1: INPUT CREDENTIALS OR OTP SENT ================= */}
        {authPhase === "INPUT" && (
          <div className="space-y-4 animate-fade-in">
            {/* Login Tab Methods Selector */}
            <div className="p-1.5 rounded-xl bg-slate-900/60 border border-white/5 grid grid-cols-2 text-center select-none mb-3">
              <button
                type="button"
                onClick={() => {
                  setAuthMethod("OTP");
                  setIsSignUpMode(false);
                  setErrorMsg("");
                }}
                className={`py-2 rounded-lg text-xs font-black transition cursor-pointer ${authMethod === "OTP" ? "bg-green-500 text-black shadow" : "text-gray-400 hover:text-white"}`}
              >
                OTP Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMethod("CREDENTIALS");
                  setErrorMsg("");
                }}
                className={`py-2 rounded-lg text-xs font-black transition cursor-pointer ${authMethod === "CREDENTIALS" ? "bg-green-500 text-black shadow" : "text-gray-400 hover:text-white"}`}
              >
                Password Login
              </button>
            </div>

            {/* OTP INTERACTION MODULES */}
            {authMethod === "OTP" ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                {/* OTP sub-tab option (Mobile vs Email) */}
                <div className="flex justify-center gap-4 text-[11px] font-bold text-gray-400 pb-1">
                  <label className="flex items-center gap-1.5 cursor-pointer hover:text-white select-none">
                    <input
                      type="radio"
                      name="otp_selector"
                      checked={otpType === "MOBILE"}
                      onChange={() => {
                        setOtpType("MOBILE");
                        setErrorMsg("");
                      }}
                      className="accent-green-500 w-3.5 h-3.5"
                    />
                    Mobile SMS OTP
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer hover:text-white select-none">
                    <input
                      type="radio"
                      name="otp_selector"
                      checked={otpType === "EMAIL"}
                      onChange={() => {
                        setOtpType("EMAIL");
                        setErrorMsg("");
                      }}
                      className="accent-green-500 w-3.5 h-3.5"
                    />
                    Email Inbox OTP
                  </label>
                </div>

                {otpType === "MOBILE" ? (
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider pl-1">
                      Phone Number
                    </label>
                    <div className="relative">
                      <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                      <input
                        type="tel"
                        required
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        placeholder="e.g. +91 98765 43210"
                        className="w-full h-11 pl-11 pr-4 rounded-xl bg-gray-955 border border-white/10 focus:border-green-500 text-xs focus:ring-1 focus:ring-green-500 focus:outline-none text-white font-sans transition placeholder-gray-600"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider pl-1">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="e.g. kartik@example.com"
                        className="w-full h-11 pl-11 pr-4 rounded-xl bg-gray-955 border border-white/10 focus:border-green-500 text-xs focus:ring-1 focus:ring-green-500 focus:outline-none text-white font-sans transition placeholder-gray-600"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-11 rounded-xl bg-green-500 hover:bg-green-400 disabled:opacity-50 transition text-black font-extrabold text-xs tracking-wide active:scale-98 select-none flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-green-500/10"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Requesting Secure OTP...
                    </>
                  ) : (
                    <>
                      Send OTP Pincode <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </form>
            ) : (
              // PASSWORD CREDENTIAL INTEGRATION MODULE (WITH FORGOT PASSWORD INQUIRY)
              <form onSubmit={handleCredentialAuth} className="space-y-4 animate-fade-in">
                
                {isSignUpMode && (
                  <div className="space-y-1.5 animate-scale-up">
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider pl-1 font-mono">
                      Choose Display Username
                    </label>
                    <div className="relative">
                      <UserPlus className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                      <input
                        type="text"
                        required
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="e.g. RockStarKittu"
                        maxLength={30}
                        className="w-full h-11 pl-11 pr-4 rounded-xl bg-gray-955 border border-white/10 focus:border-green-500 text-xs focus:ring-1 focus:ring-green-500 focus:outline-none text-white font-sans transition placeholder-gray-600"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider pl-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. user@gmail.com"
                      className="w-full h-11 pl-11 pr-4 rounded-xl bg-gray-955 border border-white/10 focus:border-green-500 text-xs focus:ring-1 focus:ring-green-500 focus:outline-none text-white font-sans transition placeholder-gray-600"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between items-center px-1">
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                      Account Password
                    </label>
                    {!isSignUpMode && (
                      <button
                        type="button"
                        onClick={() => setAuthPhase("FORGOT_PASSWORD")}
                        className="text-[10px] text-green-455 hover:underline font-bold"
                      >
                        Forgot Password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      className="w-full h-11 pl-11 pr-11 rounded-xl bg-gray-955 border border-white/10 focus:border-green-500 text-xs focus:ring-1 focus:ring-green-500 focus:outline-none text-white font-sans transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-11 rounded-xl bg-green-500 hover:bg-green-400 disabled:opacity-50 transition text-black font-extrabold text-xs tracking-wide active:scale-98 select-none flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-green-500/10"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Authenticating MongoDB...
                    </>
                  ) : (
                    <>
                      {isSignUpMode ? "Create persistent Account" : "Secure Credential Sign-In"}
                    </>
                  )}
                </button>

                {/* Alternate registration link switcher */}
                <p className="text-center text-[10px] text-gray-400">
                  {isSignUpMode ? "Already verified an account?" : "No credential profile setup yet?"}{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setIsSignUpMode(!isSignUpMode);
                      setErrorMsg("");
                      setSuccessMsg("");
                    }}
                    className="text-emerald-400 font-extrabold hover:underline"
                  >
                    {isSignUpMode ? "Sign In Credentials" : "Instantly Register Now"}
                  </button>
                </p>
              </form>
            )}

            {/* ERROR DISPLAY AREA */}
            {errorMsg && (
              <p className="text-xs font-semibold text-rose-400 bg-rose-500/10 py-2.5 px-3.5 rounded-xl border border-rose-500/20 text-center">
                {errorMsg}
              </p>
            )}

            {/* SUCCESS STATUS AREA */}
            {successMsg && (
              <p className="text-xs font-semibold text-green-400 bg-green-500/10 py-2.5 px-3.5 rounded-xl border border-green-500/20 text-center">
                {successMsg}
              </p>
            )}

            {/* REMEMBER ME CHECKBOX */}
            <div className="flex items-center justify-between px-1 text-slate-400 text-xs">
              <label className="flex items-center gap-2 select-none cursor-pointer hover:text-white text-[11px] font-semibold">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="accent-green-500 rounded border-white/10 w-3.5 h-3.5"
                />
                Remember Me on this device
              </label>

              <div className="flex items-center gap-1 text-[10px] text-gray-500 font-mono select-none">
                <Laptop className="w-3 h-3" /> Track Device
              </div>
            </div>

            {/* SOCIAL EXTERNAL: GOOGLE SIGN-IN INTERACTIVE BLOCK */}
            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-white/5"></div>
              <span className="flex-shrink mx-4 text-gray-500 uppercase font-mono text-[9px] tracking-wider font-bold">
                or proceed with
              </span>
              <div className="flex-grow border-t border-white/5"></div>
            </div>

            <button
              type="button"
              onClick={handleGoogleSignInSimulated}
              className="w-full h-11 rounded-xl bg-slate-900 border border-white/10 hover:bg-slate-850 hover:border-white/20 transition text-gray-200 text-xs font-black select-none flex items-center justify-center gap-2.5 cursor-pointer active:scale-98"
            >
              <Chrome className="w-4 h-4 text-emerald-400" />
              Sign in with Google Play ID
            </button>
          </div>
        )}

        {/* ================= PHASE 2: VERIFY OTP SCREEN ================= */}
        {authPhase === "OTP_VERIFY" && (
          <form onSubmit={handleVerifyOtp} className="space-y-4 animate-fade-in">
            <div className="space-y-1 text-center mb-4">
              <h2 className="text-lg font-black text-white">Enter Verification Code</h2>
              <p className="text-xs text-emerald-400 flex items-center justify-center gap-1">
                <span>Dispatched securely to</span>
                <strong className="underline text-white font-mono truncate max-w-[180px]">
                  {otpType === "MOBILE" ? mobile : email}
                </strong>
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider pl-1 font-mono">
                6-Digit Secret Pin
              </label>
              <div className="relative">
                <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  required
                  maxLength={6}
                  pattern="[0-9]{6}"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="Enter 6-digit pin"
                  className="w-full h-11 pl-11 pr-4 rounded-xl bg-gray-955 border border-white/10 focus:border-green-500 text-xs focus:ring-1 focus:ring-green-500 focus:outline-none text-white font-mono tracking-widest text-center transition placeholder-gray-600"
                />
              </div>
            </div>

            {errorMsg && (
              <p className="text-xs font-semibold text-rose-400 bg-rose-500/10 py-1.5 px-3.5 rounded-xl border border-rose-500/20 text-center">
                {errorMsg}
              </p>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={resetFlow}
                className="flex-1 h-11 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition text-white text-[11px] font-bold cursor-pointer"
              >
                Change details
              </button>

              <button
                type="submit"
                disabled={isLoading || otpCode.length < 6}
                className="flex-1 h-11 rounded-xl bg-green-500 hover:bg-green-400 disabled:opacity-50 transition text-black font-extrabold text-[11px] tracking-wide cursor-pointer flex items-center justify-center gap-1 shadow-lg shadow-green-500/10"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  "Verify Gate OTP"
                )}
              </button>
            </div>

            <p className="text-center">
              <button
                type="button"
                onClick={() => setShowBanner(true)}
                className="text-[10px] text-gray-500 hover:text-white transition cursor-pointer flex items-center gap-1.5 mx-auto font-semibold"
              >
                <HelpCircle className="w-3.5 h-3.5" /> Delay? Re-render simulation notifier
              </button>
            </p>
          </form>
        )}

        {/* ================= PHASE 3: CREATE USERNAME PROFILE STATE ================= */}
        {authPhase === "CREATE_ACCOUNT" && (
          <form onSubmit={handleCreateMongoDBAccount} className="space-y-4 animate-scale-up">
            <div className="space-y-1 text-center mb-4">
              <div className="w-10 h-10 bg-emerald-500/15 text-emerald-450 rounded-full flex items-center justify-center mx-auto mb-2.5 border border-emerald-500/30">
                <CheckCircle className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-black text-white">Verification Succeeded</h2>
              <p className="text-xs text-gray-400 max-w-xs mx-auto">
                No user associated on MongoDB. Register choice nickname to initiate workspace.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider pl-1 font-mono">
                Choose Profile Username
              </label>
              <div className="relative">
                <UserPlus className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. RockStarKittu"
                  maxLength={30}
                  className="w-full h-11 pl-11 pr-4 rounded-xl bg-gray-955 border border-white/10 focus:border-green-500 text-xs focus:ring-1 focus:ring-green-500 focus:outline-none text-white font-sans transition placeholder-gray-600"
                />
              </div>
            </div>

            {errorMsg && (
              <p className="text-xs font-semibold text-rose-400 bg-rose-500/10 py-1.5 px-3.5 rounded-xl border border-rose-500/20 text-center">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading || !username.trim()}
              className="w-full h-11 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 transition text-black font-extrabold text-xs tracking-wide cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Updating MongoDB metadata...
                </>
              ) : (
                "Publish Profile"
              )}
            </button>
          </form>
        )}

        {/* ================= PHASE 4: FORGOT PASSWORD RECOVERY MODULE ================= */}
        {authPhase === "FORGOT_PASSWORD" && (
          <div className="space-y-4 animate-fade-in">
            <div className="space-y-1 text-center mb-2">
              <h2 className="text-lg font-black text-white">Reset Account Password</h2>
              <p className="text-xs text-slate-400">
                Enter your email address to receive password reset security pincode.
              </p>
            </div>

            <form onSubmit={handleForgotPassword} className="space-y-3">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider pl-1">
                  Registered Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="user@gmail.com"
                    className="w-full h-11 pl-11 pr-4 rounded-xl bg-gray-955 border border-white/10 focus:border-green-500 text-xs focus:outline-none text-white font-sans transition"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAuthPhase("INPUT");
                    setErrorMsg("");
                    setSuccessMsg("");
                  }}
                  className="flex-1 h-11 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white text-[11px] font-bold cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 h-11 rounded-xl bg-green-500 hover:bg-green-400 text-black font-extrabold text-[11px] cursor-pointer inline-flex items-center justify-center gap-1"
                >
                  Send Recovery Code
                </button>
              </div>
            </form>

            {/* Set New Password Form */}
            <div className="border-t border-white/5 pt-4">
              <h3 className="text-xs font-bold text-white mb-2 font-mono">Input Reset Verification Code</h3>
              <form onSubmit={handleResetPassword} className="space-y-3">
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider pl-1">
                    6-digit Recovery Code
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={recoveryCode}
                    onChange={(e) => setRecoveryCode(e.target.value.replace(/\D/g, ""))}
                    placeholder="Enter security code"
                    className="w-full h-11 px-4 rounded-xl bg-gray-955 border border-white/10 text-xs font-mono text-center tracking-widest text-white focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider pl-1">
                    Enter New Password
                  </label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="A strong password"
                    className="w-full h-11 px-4 rounded-xl bg-gray-955 border border-white/10 text-xs text-white focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading || recoveryCode.length < 6 || !newPassword.trim()}
                  className="w-full h-11 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs cursor-pointer active:scale-98"
                >
                  Verify Code & update Password
                </button>
              </form>
            </div>

            {errorMsg && (
              <p className="text-xs font-semibold text-rose-400 bg-rose-500/10 py-1.5 px-3.5 rounded-xl border border-rose-500/20 text-center">
                {errorMsg}
              </p>
            )}

            {successMsg && (
              <p className="text-xs font-semibold text-green-400 bg-green-500/10 py-1.5 px-3.5 rounded-xl border border-green-500/20 text-center">
                {successMsg}
              </p>
            )}
          </div>
        )}

        {/* ================= PHASE 5: TWO-FACTOR MFA VERIFICATION STAGE ================= */}
        {authPhase === "MFA_PROMPT" && (
          <form onSubmit={handleVerify2FACode} className="space-y-4 animate-scale-up text-center font-sans">
            <div className="w-12 h-12 bg-green-500/10 border border-green-500/25 rounded-full flex items-center justify-center mx-auto mb-2 select-none shadow">
              <Fingerprint className="w-6 h-6 text-green-400 animate-pulse" />
            </div>

            <div>
              <h2 className="text-lg font-black text-white">Two-Factor Authentication</h2>
              <p className="text-xs text-slate-400 max-w-xs mx-auto mt-1">
                This Kittu Music account is protected by MFA. Validate code from your Google Authenticator app.
              </p>
            </div>

            <div className="space-y-2 text-left pt-2">
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1 font-mono">
                Verification Code
              </label>
              <div className="relative">
                <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400" />
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="000 000"
                  className="w-full h-11 pl-11 pr-4 rounded-xl bg-gray-955 border border-white/10 text-xs text-white text-center font-mono tracking-widest focus:outline-none focus:border-green-500"
                />
              </div>
            </div>

            <div className="p-3 bg-slate-900/40 rounded-xl border border-white/5 text-[10px] text-gray-500 text-left">
              <strong>Simulated verification bypass:</strong> Entering any 6-digit number will successfully approve verification for the preview convenience.
            </div>

            {errorMsg && (
              <p className="text-xs font-semibold text-rose-450 bg-rose-500/10 py-1.5 px-3 rounded-xl border border-rose-500/20">
                {errorMsg}
              </p>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setAuthPhase("INPUT");
                  setMfaCode("");
                  setErrorMsg("");
                  setPendingUserPayload(null);
                }}
                className="flex-1 h-11 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-xs font-bold font-sans cursor-pointer"
              >
                Abort
              </button>

              <button
                type="submit"
                disabled={isLoading || mfaCode.length < 6}
                className="flex-1 h-11 rounded-xl bg-green-500 hover:bg-green-400 text-black font-extrabold text-xs cursor-pointer inline-flex items-center justify-center gap-1.5 shadow"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Verify Identity"}
              </button>
            </div>
          </form>
        )}

      </div>

      {/* Trust & Policy Info bar */}
      <div className="rounded-2xl overflow-hidden p-4 border border-white/5 bg-gray-950/40 relative select-none mt-auto">
        <div className="absolute top-3.5 right-3.5 p-1 rounded bg-slate-900 border border-emerald-500/20">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
        </div>
        <div className="pr-8">
          <h3 className="font-sans text-xs font-bold text-gray-300 flex items-center gap-1.5">
            <Waves className="w-3.5 h-3.5 text-emerald-400 animate-pulse" /> Advanced Security Engine
          </h3>
          <p className="font-sans text-[11px] text-gray-500 leading-relaxed mt-1">
            Now packing Email OTP, OIDC simulation tokens, device session list revocation trackers, and Two-Factor Multi-Authentication profiles fully synchronized under MongoDB database collections.
          </p>
        </div>
      </div>
    </div>
  );
};
