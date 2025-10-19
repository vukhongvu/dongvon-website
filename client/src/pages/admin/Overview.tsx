import AdminLayout from "@/components/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Users, UserCheck, BarChart3, Wallet, TrendingUp, Clock } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function AdminOverview() {
  const { data: stats, isLoading } = trpc.admin.getStats.useQuery();
  const { data: pendingBorrowers } = trpc.admin.getAllBorrowers.useQuery({ status: "pending", limit: 5 });
  const { data: pendingInvestors } = trpc.admin.getAllInvestors.useQuery({ status: "pending", limit: 5 });

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-muted-foreground">Đang tải...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  const statCards = [
    {
      title: "Tổng người dùng",
      value: stats?.totalUsers || 0,
      icon: Users,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      title: "Người vay",
      value: stats?.totalBorrowers || 0,
      icon: UserCheck,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      title: "Nhà đầu tư",
      value: stats?.totalInvestors || 0,
      icon: BarChart3,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
    {
      title: "Giao dịch",
      value: stats?.totalPayments || 0,
      icon: Wallet,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
    },
    {
      title: "Doanh thu",
      value: new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
      }).format(stats?.totalRevenue || 0),
      icon: TrendingUp,
      color: "text-emerald-600",
      bgColor: "bg-emerald-50",
    },
    {
      title: "Chờ duyệt",
      value: (stats?.pendingBorrowers || 0) + (stats?.pendingInvestors || 0),
      icon: Clock,
      color: "text-amber-600",
      bgColor: "bg-amber-50",
    },
  ];

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Tổng quan</h1>
          <p className="text-muted-foreground mt-2">
            Thống kê và quản lý marketplace Dòng Vốn
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {statCards.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.title}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </CardTitle>
                  <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                    <Icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Pending Reviews */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Pending Borrowers */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Người vay chờ duyệt</CardTitle>
                <Button asChild variant="outline" size="sm">
                  <Link href="/admin/borrowers">Xem tất cả</Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {!pendingBorrowers || pendingBorrowers.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  Không có hồ sơ chờ duyệt
                </p>
              ) : (
                <div className="space-y-4">
                  {pendingBorrowers.map((borrower) => (
                    <div
                      key={borrower.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex-1">
                        <p className="font-medium">{borrower.fullName}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Intl.NumberFormat("vi-VN", {
                            style: "currency",
                            currency: "VND",
                          }).format(Number(borrower.requestedAmount))}
                        </p>
                      </div>
                      <Button asChild variant="ghost" size="sm">
                        <Link href={`/admin/borrowers?id=${borrower.id}`}>
                          Xem
                        </Link>
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Pending Investors */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Nhà đầu tư chờ duyệt</CardTitle>
                <Button asChild variant="outline" size="sm">
                  <Link href="/admin/investors">Xem tất cả</Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {!pendingInvestors || pendingInvestors.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  Không có hồ sơ chờ duyệt
                </p>
              ) : (
                <div className="space-y-4">
                  {pendingInvestors.map((investor) => (
                    <div
                      key={investor.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex-1">
                        <p className="font-medium">{investor.fullName}</p>
                        <p className="text-sm text-muted-foreground">
                          Hạn mức:{" "}
                          {new Intl.NumberFormat("vi-VN", {
                            style: "currency",
                            currency: "VND",
                          }).format(Number(investor.maxLoanAmount))}
                        </p>
                      </div>
                      <Button asChild variant="ghost" size="sm">
                        <Link href={`/admin/investors?id=${investor.id}`}>
                          Xem
                        </Link>
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Thao tác nhanh</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Button asChild variant="outline" className="h-20">
                <Link href="/admin/users">
                  <div className="text-center">
                    <Users className="h-6 w-6 mx-auto mb-2" />
                    <span>Quản lý Users</span>
                  </div>
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-20">
                <Link href="/admin/borrowers">
                  <div className="text-center">
                    <UserCheck className="h-6 w-6 mx-auto mb-2" />
                    <span>Duyệt người vay</span>
                  </div>
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-20">
                <Link href="/admin/investors">
                  <div className="text-center">
                    <BarChart3 className="h-6 w-6 mx-auto mb-2" />
                    <span>Duyệt nhà đầu tư</span>
                  </div>
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-20">
                <Link href="/admin/payments">
                  <div className="text-center">
                    <Wallet className="h-6 w-6 mx-auto mb-2" />
                    <span>Giao dịch</span>
                  </div>
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}

