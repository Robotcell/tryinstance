"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import { logger } from "@/lib/logger";

interface Invitation {
  id: string;
  email: string;
  role: string;
  company: {
    name: string;
    companyId: string;
  };
  expiresAt: string;
}

export default function InvitePage() {
  const params = useParams();
  const router = useRouter();
  const { data: session, status } = useSession();
  const token = params?.token as string;
  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAccepting, setIsAccepting] = useState(false);
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  useEffect(() => {
    if (token) {
      fetchInvitation();
    }
  }, [token]);

  useEffect(() => {
    if (status === "authenticated" && invitation && session?.user?.email === invitation.email) {
      // User is logged in and email matches, accept the invitation
      acceptInvitation();
    }
  }, [status, session, invitation]);

  const fetchInvitation = async () => {
    try {
      const response = await fetch(`/api/auth/invite/${token}`);
      if (!response.ok) {
        let errorMessage = "Invalid or expired invitation";
        try {
          const contentType = response.headers.get("content-type");
          if (contentType && contentType.includes("application/json")) {
            const error = await response.json();
            errorMessage = error.message || error.error || errorMessage;
          }
        } catch {
          // Ignore JSON parse errors for non-JSON responses
        }
        throw new Error(errorMessage);
      }
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Invalid response received from server");
      }
      const data = await response.json();
      setInvitation(data);
    } catch (error: any) {
      setError(error.message || "Failed to load invitation");
    } finally {
      setIsLoading(false);
    }
  };

  const acceptInvitation = async () => {
    if (!invitation || !session) return;

    setIsAccepting(true);
    try {
      const response = await fetch(`/api/auth/accept-invite`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });

      if (!response.ok) {
        let errorMessage = "Failed to accept invitation";
        try {
          const contentType = response.headers.get("content-type");
          if (contentType && contentType.includes("application/json")) {
            const error = await response.json();
            errorMessage = error.message || error.error || errorMessage;
          }
        } catch {
          // Ignore JSON parse errors for non-JSON responses
        }
        throw new Error(errorMessage);
      }

      router.push("/dashboard");
    } catch (error: any) {
      logger.error("Accept invitation error:", error);
      setError(error.message || "Failed to accept invitation");
      setIsAccepting(false);
    }
  };

  const handleSignIn = async (provider: "google" | "email") => {
    if (provider === "email" && invitation) {
      setIsSendingEmail(true);
      setError(null);
      try {
        const result = await signIn("email", {
          email: invitation.email,
          redirect: false,
          callbackUrl: `/invite/${token}`,
        });

        if (result?.error) {
          setError("Failed to send magic link. Please try again.");
          setIsSendingEmail(false);
        } else {
          // Magic link sent successfully
          setEmailSent(true);
          setIsSendingEmail(false);
        }
      } catch (error: any) {
        logger.error("Email sign-in error:", error);
        setError("Failed to send magic link. Please try again.");
        setIsSendingEmail(false);
      }
    } else if (provider === "google") {
      await signIn("google", {
        callbackUrl: `/invite/${token}`,
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-lg">Loading invitation...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-md text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <a
            href="/login"
            className="text-blue-600 hover:text-blue-500 font-medium"
          >
            Go to login
          </a>
        </div>
      </div>
    );
  }

  if (!invitation) {
    return null;
  }

  const isExpired = new Date(invitation.expiresAt) < new Date();
  const isAuthenticated = status === "authenticated";
  const emailMatches = session?.user?.email === invitation.email;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md space-y-8 rounded-lg bg-white p-8 shadow-md">
        <div>
          <h2 className="mt-6 text-center text-3xl font-bold text-gray-900">
            You've been invited!
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Join {invitation.company.name} as {invitation.role}
          </p>
        </div>

        {isExpired ? (
          <div className="rounded-md bg-red-50 p-4">
            <p className="text-sm text-red-800">
              This invitation has expired. Please contact your administrator for a new invitation.
            </p>
          </div>
        ) : isAuthenticated && emailMatches ? (
          <div className="space-y-4">
            {isAccepting ? (
              <div className="text-center">
                <p className="text-gray-600">Accepting invitation...</p>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-gray-600">
                  You're signed in as {session?.user?.email}. Click below to accept the invitation.
                </p>
                <button
                  onClick={acceptInvitation}
                  className="flex w-full justify-center rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
                >
                  Accept Invitation
                </button>
              </div>
            )}
          </div>
        ) : emailSent ? (
          <div className="space-y-4">
            <div className="rounded-md bg-green-50 p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-green-800">
                    Magic link sent!
                  </h3>
                  <div className="mt-2 text-sm text-green-700">
                    <p>
                      We've sent a magic link to <strong>{invitation.email}</strong>.
                      Check your email and click the link to sign in.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <button
              onClick={() => {
                setEmailSent(false);
                handleSignIn("email");
              }}
              className="flex w-full justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
            >
              Resend Magic Link
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Sign in with <strong>{invitation.email}</strong> to accept this invitation.
            </p>

            <button
              onClick={() => handleSignIn("google")}
              disabled={isSendingEmail}
              className="flex w-full items-center justify-center gap-3 rounded-md border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Continue with Google
            </button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="bg-white px-2 text-gray-500">Or</span>
              </div>
            </div>

            <button
              onClick={() => handleSignIn("email")}
              disabled={isSendingEmail}
              className="flex w-full items-center justify-center gap-2 rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSendingEmail ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Sending magic link...
                </>
              ) : (
                <>
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  Sign in with Email
                </>
              )}
            </button>

            {error && (
              <div className="rounded-md bg-red-50 p-3">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

