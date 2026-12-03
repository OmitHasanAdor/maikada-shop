import SignInClient from "./SignInClient";

export const metadata = {
  title: "Sign In | Maikada",
  description: "Sign in to your Maikada account.",
  robots: { index: false, follow: false },
};

export default function SignInPage() {
  return <SignInClient />;
}