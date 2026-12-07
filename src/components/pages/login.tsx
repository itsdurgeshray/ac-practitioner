'use client';

import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Alert, Field, FormError, Ico } from '@/components/app/kit';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ZohoMark } from '@/components/ui/ZohoMark';
import { isEmail } from '@/lib/format';
import { act, me, useMounted, useStore } from '@/lib/store';

/* Same sign-in as the admin: brand panel left, Zoho with two-step verification right */
export function Login() {
  const s = useStore();
  const mounted = useMounted();
  const router = useRouter();
  const next = useSearchParams().get('next');
  const safeNext = next && next.startsWith('/') && !next.startsWith('//') ? next : '/today';
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const signedIn = mounted && !!me(s);
  useEffect(() => {
    if (signedIn) router.replace(safeNext);
  }, [signedIn, router, safeNext]);

  return (
    <div className="bg-page grid min-h-svh grid-cols-2 max-[899px]:grid-cols-1">
      <div className="rounded-24 relative m-4 flex flex-col justify-end overflow-hidden p-12 text-white [background:var(--forest)] max-[899px]:hidden">
        <span className="text-12 text-g-200 font-medium tracking-[1.2px] uppercase">
          Autonomic Coaching practitioner
        </span>
        <p className="text-32 mt-3 max-w-[440px] tracking-[-0.02em]">
          Every client, from the first intake to the coaching track.
        </p>
        <p className="text-14 mt-3 text-white/64">
          Findings, plans and reviews stay with the client record.
        </p>
      </div>
      <div className="flex flex-col justify-center px-6 py-12 md:px-16">
        <div className="mx-auto w-full max-w-[400px]">
          <div className="mb-10 flex items-center gap-2.5">
            <Image
              src="/images/autonomic-coaching-mark.png"
              alt=""
              width={170}
              height={240}
              className="h-9 w-auto"
            />
            <span className="text-16 font-medium">Autonomic Coaching</span>
            <Badge tone="outline">Practitioner</Badge>
          </div>
          {step === 'email' ? (
            <form
              noValidate
              className="flex flex-col gap-5"
              onSubmit={(e) => {
                e.preventDefault();
                if (!isEmail(email))
                  return setError(
                    'Enter your work email, for example name@autonomicwellness.co.za.',
                  );
                if (!s.practitioners.some((p) => p.email === email.trim().toLowerCase()))
                  return setError(
                    'This email is not a practitioner account. Ask the admin team to add you.',
                  );
                setBusy(true);
                setTimeout(() => (setBusy(false), setStep('code'), setError(undefined)), 500);
              }}
            >
              <div>
                <h1 className="text-32 text-g-900 tracking-[-0.02em]">
                  Sign in to the practitioner platform
                </h1>
                <p className="text-14 text-ink-2 mt-2">
                  Practitioners sign in with their Zoho account. Two-step verification is required.
                </p>
              </div>
              {next && (
                <Alert tone="info" icon="i-lock-simple" title="Sign in to continue">
                  You will go back to the page you opened.
                </Alert>
              )}
              <Field label="Work email" htmlFor="lg-e" error={error}>
                <Input
                  id="lg-e"
                  size="lg"
                  type="email"
                  autoComplete="username"
                  placeholder="name@autonomicwellness.co.za"
                  value={email}
                  aria-invalid={!!error || undefined}
                  onChange={(e) => (setEmail(e.target.value), setError(undefined))}
                />
              </Field>
              <Button type="submit" variant="primary" size="lg" block disabled={busy}>
                {busy ? (
                  <span className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" />
                ) : (
                  <ZohoMark className="h-4 w-auto" />
                )}
                Continue with Zoho
              </Button>
            </form>
          ) : (
            <form
              noValidate
              className="flex flex-col gap-5"
              onSubmit={(e) => {
                e.preventDefault();
                if (!/^\d{6}$/.test(code))
                  return setError('Enter the 6 digit code from Zoho OneAuth.');
                if (code === '000000')
                  return setError(
                    'That code is not right. Codes change every 30 seconds, so use the newest one.',
                  );
                const res = act.signIn(email);
                if (!res.ok) return setError(res.error);
                router.replace(safeNext);
              }}
            >
              <div>
                <h1 className="text-32 text-g-900 tracking-[-0.02em]">Enter your code</h1>
                <p className="text-14 text-ink-2 mt-2">
                  Open Zoho OneAuth on your phone and enter the 6 digit code for{' '}
                  <b className="text-ink font-medium">{email}</b>.
                </p>
              </div>
              <Field
                label="Verification code"
                htmlFor="lg-c"
                error={error}
                hint="Any 6 digits work in this demo."
              >
                <Input
                  id="lg-c"
                  size="lg"
                  className="num tracking-[0.4em]"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="000000"
                  value={code}
                  aria-invalid={!!error || undefined}
                  onChange={(e) => (
                    setCode(e.target.value.replace(/\D/g, '').slice(0, 6)),
                    setError(undefined)
                  )}
                />
              </Field>
              <Button type="submit" variant="primary" size="lg" block disabled={code.length < 6}>
                Verify and sign in
              </Button>
              <Button
                variant="ghost"
                className="self-start"
                onClick={() => (setStep('email'), setCode(''), setError(undefined))}
              >
                <Ico name="i-arrow-left" />
                Use another account
              </Button>
              <FormError />
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
