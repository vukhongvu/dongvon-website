import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { CONTACT_INFO } from "@/lib/contact";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { Building2, HandCoins, Loader2, MessageCircle } from "lucide-react";
import { Link, useLocation } from "wouter";

export default function Dashboard() {
  const { user, isAuthenticated, loading: authLoading, logout } = useAuth();
  const [, setLocation] = useLocation();

  const { data: borrowerProfile, isLoading: borrowerLoading } =
    trpc.borrower.getMyProfile.useQuery(undefined, {
      enabled: isAuthenticated,
    });

  const { data: investorProfile, isLoading: investorLoading } =
    trpc.investor.getMyProfile.useQuery(undefined, {
      enabled: isAuthenticated,
    });

  if (authLoading || borrowerLoading || investorLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    setLocation("/");
    return null;
  }

  const hasBorrowerProfile = !!borrowerProfile;
  const hasInvestorProfile = !!investorProfile;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-3 cursor-pointer">
              <img src={CONTACT_INFO.logo} alt="Dòng Vốn" className="h-10 w-10 object-contain" />
              <h1 className="text-2xl font-bold text-primary">Dòng Vốn</h1>
            </div>
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">Xin chào, {user?.name}</span>
            <Link href="/messages">
              <Button variant="outline" className="relative">
                <MessageCircle className="h-4 w-4 mr-2" />
                Tin nhắn
              </Button>
            </Link>
            <Button
              variant="outline"
              onClick={() => {
                logout();
              }}
            >
              Đăng xuất
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <h2 className="text-3xl font-bold mb-8">Bảng điều khiển</h2>

        {!hasBorrowerProfile && !hasInvestorProfile && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Chào mừng đến với Dòng Vốn!</CardTitle>
              <CardDescription>
                Hãy chọn vai trò của bạn để bắt đầu sử dụng nền tảng
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <Card className="border-2 border-blue-200 hover:border-blue-400 transition-colors cursor-pointer">
                  <CardHeader>
                    <Building2 className="h-12 w-12 text-blue-600 mb-2" />
                    <CardTitle>Tôi cần vay vốn</CardTitle>
                    <CardDescription>
                      Tạo hồ sơ người vay để kết nối với các nhà đầu tư
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Link href="/borrower/create">
                      <Button className="w-full">Tạo hồ sơ người vay</Button>
                    </Link>
                  </CardContent>
                </Card>

                <Card className="border-2 border-purple-200 hover:border-purple-400 transition-colors cursor-pointer">
                  <CardHeader>
                    <HandCoins className="h-12 w-12 text-purple-600 mb-2" />
                    <CardTitle>Tôi muốn đầu tư</CardTitle>
                    <CardDescription>
                      Tạo hồ sơ nhà đầu tư để tìm kiếm cơ hội cho vay
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Link href="/investor/create">
                      <Button className="w-full">Tạo hồ sơ nhà đầu tư</Button>
                    </Link>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        )}

        {(hasBorrowerProfile || hasInvestorProfile) && (
          <Tabs defaultValue={hasBorrowerProfile ? "borrower" : "investor"} className="space-y-6">
            <TabsList className="grid w-full max-w-md grid-cols-2">
              {hasBorrowerProfile && <TabsTrigger value="borrower">Người vay</TabsTrigger>}
              {hasInvestorProfile && <TabsTrigger value="investor">Nhà đầu tư</TabsTrigger>}
            </TabsList>

            {hasBorrowerProfile && (
              <TabsContent value="borrower" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Hồ sơ người vay</CardTitle>
                    <CardDescription>Thông tin yêu cầu vay vốn của bạn</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Họ tên</p>
                        <p className="font-medium">{borrowerProfile.fullName}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Số điện thoại</p>
                        <p className="font-medium">{borrowerProfile.phone}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Địa chỉ</p>
                        <p className="font-medium">{borrowerProfile.address}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Số tiền cần vay</p>
                        <p className="font-medium text-blue-600">
                          {borrowerProfile.requestedAmount.toLocaleString("vi-VN")} VNĐ
                        </p>
                      </div>
                      <div className="md:col-span-2">
                        <p className="text-sm text-muted-foreground">Mô tả</p>
                        <p className="font-medium">{borrowerProfile.description || "Chưa có"}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Trạng thái</p>
                        <p className="font-medium">
                          <span
                            className={`px-2 py-1 rounded text-xs ${
                              borrowerProfile.status === "approved"
                                ? "bg-green-100 text-green-800"
                                : borrowerProfile.status === "pending"
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-gray-100 text-gray-800"
                            }`}
                          >
                            {borrowerProfile.status === "approved"
                              ? "Đã duyệt"
                              : borrowerProfile.status === "pending"
                              ? "Chờ duyệt"
                              : borrowerProfile.status === "rejected"
                              ? "Từ chối"
                              : "Nháp"}
                          </span>
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Link href="/borrower/edit">
                        <Button variant="outline">Chỉnh sửa hồ sơ</Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Nhà đầu tư quan tâm</CardTitle>
                    <CardDescription>Danh sách các nhà đầu tư đã xem hồ sơ của bạn</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground text-center py-8">
                      Chưa có nhà đầu tư nào quan tâm
                    </p>
                  </CardContent>
                </Card>
              </TabsContent>
            )}

            {hasInvestorProfile && (
              <TabsContent value="investor" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Hồ sơ nhà đầu tư</CardTitle>
                    <CardDescription>Thông tin đầu tư của bạn</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Họ tên</p>
                        <p className="font-medium">{investorProfile.fullName}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Số điện thoại</p>
                        <p className="font-medium">{investorProfile.phone}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Địa chỉ</p>
                        <p className="font-medium">{investorProfile.address}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Hạn mức cho vay</p>
                        <p className="font-medium text-purple-600">
                          {investorProfile.maxLoanAmount.toLocaleString("vi-VN")} VNĐ
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Bán kính ưu tiên</p>
                        <p className="font-medium">{investorProfile.preferredRadiusKm} km</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Link href="/investor/edit">
                        <Button variant="outline">Chỉnh sửa hồ sơ</Button>
                      </Link>
                      <Link href="/investor/search">
                        <Button>Tìm kiếm người vay</Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Người vay đã lưu</CardTitle>
                    <CardDescription>Danh sách người vay bạn đã mở khóa thông tin</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground text-center py-8">
                      Bạn chưa mở khóa thông tin người vay nào
                    </p>
                  </CardContent>
                </Card>
              </TabsContent>
            )}
          </Tabs>
        )}
      </div>
    </div>
  );
}

