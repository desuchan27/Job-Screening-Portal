"use client";

import { CheckCircle2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { confirmEmailCode, requestEmailCode } from "@/server/actions/application";

const GENERIC_ERROR = "Something went wrong. Please try again.";

export type VerifiedEmail = { email: string; token: string; hasExistingApplication: boolean };

interface EmailVerificationProps {
  jobId: string;
  email: string;
  verified: VerifiedEmail | null;
  onVerified: (verified: VerifiedEmail) => void;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

// A one-time code proves the applicant owns the address before the application is accepted; the
// token it returns is sent with the submission.
export function EmailVerification({ jobId, email, verified, onVerified }: EmailVerificationProps) {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const [codeMinutes, setCodeMinutes] = useState(10);

  const address = normalizeEmail(email);
  const isVerified = verified?.email === address;

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = setTimeout(() => setResendIn((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendIn]);

  if (isVerified) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-4">
        <CheckCircle2 className="h-5 w-5 text-green-600" />
        <p className="text-sm text-green-900">{address} is verified.</p>
      </div>
    );
  }

  const sendCode = async () => {
    setBusy(true);
    setError(null);
    try {
      const result = await requestEmailCode({ jobId, email: address });
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setSentTo(address);
      setCode("");
      setResendIn(result.data.resendAfterSeconds);
      setCodeMinutes(Math.round(result.data.expiresInSeconds / 60));
    } catch {
      setError(GENERIC_ERROR);
    } finally {
      setBusy(false);
    }
  };

  const confirmCode = async () => {
    setBusy(true);
    setError(null);
    try {
      const result = await confirmEmailCode({ jobId, email: address, code });
      if (!result.ok) {
        setError(result.fields?.[0]?.message ?? result.message);
        return;
      }
      onVerified({
        email: address,
        token: result.data.verificationToken,
        hasExistingApplication: result.data.hasExistingApplication,
      });
    } catch {
      setError(GENERIC_ERROR);
    } finally {
      setBusy(false);
    }
  };

  const codeSent = sentTo === address;

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
      <p className="text-sm font-semibold text-gray-900">Verify your email address</p>
      {!codeSent ? (
        <>
          <p className="text-sm text-slate-600">
            We&apos;ll email you a 6-digit code to confirm this address is yours.
          </p>
          <div>
            <Button
              variant="primary"
              onClick={sendCode}
              isLoading={busy}
              disabled={!EMAIL_PATTERN.test(address)}
            >
              Send code
            </Button>
          </div>
        </>
      ) : (
        <>
          <p className="text-sm text-slate-600">
            We sent a code to <strong>{address}</strong>. It expires in {codeMinutes} minutes; check
            your spam folder if you don&apos;t see it.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="123456"
              aria-label="Verification code"
              className="w-32 rounded-md border border-slate-300 px-3 py-2 text-center tracking-[0.3em]"
            />
            <Button
              variant="primary"
              onClick={confirmCode}
              isLoading={busy}
              disabled={code.length !== 6}
            >
              Verify
            </Button>
            <Button variant="ghost" onClick={sendCode} disabled={busy || resendIn > 0}>
              {resendIn > 0 ? `Resend in ${resendIn}s` : "Resend code"}
            </Button>
          </div>
        </>
      )}
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
