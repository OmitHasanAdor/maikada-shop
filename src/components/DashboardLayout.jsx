import Sidebar from "@/components/Sidebar";

const DashboardLayout = ({ children, role, userName, userEmail }) => {
  return (
    <div className="flex min-h-screen flex-col bg-[#F7F3EE] md:flex-row">
      <Sidebar role={role} userName={userName} userEmail={userEmail} />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
};

export default DashboardLayout;