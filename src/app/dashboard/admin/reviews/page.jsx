import ReviewsAdminClient from "./ReviewsAdminClient";

export const metadata = {
  title: "Reviews | Admin",
  robots: { index: false, follow: false },
};

export default function AdminReviewsPage() {
  return <ReviewsAdminClient />;
}