import type { Metadata } from "next";
import Link from "next/link";
import { SignUpForm } from "@/components/SignUpForm";
import { VisitTracker } from "@/components/VisitTracker";
import { Footer } from "@/components/Footer";
import { FREE_PERIOD_MESSAGE } from "@/lib/freePeriod";

export const metadata: Metadata = {
  title: "Sign up",
};

export default function SignUpPage() {
  return (
    <main className="shell shell--bare">
      <VisitTracker path="/signup" />
      <h1 className="sr-only">Sign up</h1>
      <div style={{ textAlign: "center", marginBottom: 28 }}>
        <div className="wordmark wordmark--lg">Booktight</div>
        <div className="tagline" style={{ marginTop: 6 }}>
          Job scheduling, sorted by geography
        </div>
        <p className="note" style={{ marginTop: 10 }}>
          {FREE_PERIOD_MESSAGE}
        </p>
      </div>

      <div className="card">
        <SignUpForm />
      </div>

      <p style={{ textAlign: "center", marginTop: 18 }}>
        <Link href="/login" className="muted" style={{ fontSize: 13 }}>
          Already have an account? Sign in
        </Link>
      </p>

      <Footer />
      <p className="version">v1.0.2-stable</p>
    </main>
  );
}
