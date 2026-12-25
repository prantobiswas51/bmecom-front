import Link from "next/link";
import { Alert } from "./ui/Alert";

/** A refused order, with a way forward when the refusal is about the shopper's account. */
export function OrderError({ message }: { message: string }) {
  const next = message.includes("create and verify your account")
    ? { href: "/auth/signup", label: "Create an account" }
    : message.includes("verify your email")
      ? { href: "/account", label: "Go to My account" }
      : null;
  return (
    <Alert tone="error">
      {message}
      {next && (
        <>
          {" "}
          <Link href={next.href} className="font-bold underline">
            {next.label}
          </Link>
        </>
      )}
    </Alert>
  );
}
