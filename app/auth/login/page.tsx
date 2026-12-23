import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Alert } from "../../components/ui/Alert";
import { AuthCard, linkClass } from "../_components/AuthCard";
import { LoginForm } from "../_components/forms";
import { GoogleButton } from "../_components/GoogleButton";

export const metadata: Metadata = { title: "Sign in | BongoMaker Store" };

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

const GOOGLE_ERRORS: Record<string, string> = {
  cancelled: "Google sign-in was not completed. Please try again.",
  failed: "Google sign-in failed. Please try again, or use your password.",
  password: "An account with this email already exists. Sign in with your password.",
  unavailable: "Google sign-in is not available right now.",
};

async function Form({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const next = typeof params.next === "string" ? params.next : undefined;
  const notice = params.reset ? "Your password was updated. Sign in with the new one." : undefined;
  const google = typeof params.google === "string" ? GOOGLE_ERRORS[params.google] : undefined;
  return (
    <>
      {google && (
        <div className="mb-5">
          <Alert tone="error">{google}</Alert>
        </div>
      )}
      <LoginForm next={next} notice={notice} />
      <Suspense fallback={null}>
        <GoogleButton next={next} />
      </Suspense>
    </>
  );
}

export default function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <AuthCard
      title="Welcome back"
      subtitle="Sign in to track orders and check out faster."
      footer={
        <>
          New to BongoMaker?{" "}
          <Link href="/auth/signup" className={linkClass}>Create an account</Link>
        </>
      }
    >
      <Suspense fallback={<div className="h-64" aria-hidden="true" />}>
        <Form searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}
