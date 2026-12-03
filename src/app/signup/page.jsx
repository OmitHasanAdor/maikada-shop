import SignUpClient from "./SignUpClient";

export const metadata = {
  title: "Sign Up | Maikada",
  description: "Create your Maikada account — modest fashion, made simple.",
  robots: { index: false, follow: false },
};

export default function SignUpPage() {
  return <SignUpClient />;
}