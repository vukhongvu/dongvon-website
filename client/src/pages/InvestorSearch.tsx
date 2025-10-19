import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { CONTACT_INFO } from "@/lib/contact";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { Building2, Loader2, Lock, MapPin } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";

export default function InvestorSearch() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();

  const [searchParams, setSearchParams] = useState({
    minAmount: "",
    maxAmount: "",
    radiusKm: "10",
  });

  const { data: investorProfile } = trpc.investor.getMyProfile.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const { data: borrowers, isLoading: searchLoading } = trpc.investor.searchBorrowers.useQuery(
    {
      radiusKm: Number(searchParams.radiusKm),
      minAmount: searchParams.minAmount ? Number(searchParams.minAmount) : undefined,
      maxAmount: searchParams.maxAmount ? Number(searchParams.maxAmount) : undefined,
    },
    {
      enabled: isAuthenticated && !!investorProfile,
    }
  );

  const createPaymentMutation = trpc.payment.createContactPayment.useMutation({
    onSuccess: (data) => {
      toast.success(`Đơn thanh toán đã được tạo. Số tiền: ${data.amount.toLocaleString("vi-VN")} VNĐ`);
      // In production, redirect to payment gateway
      toast.info("Chức năng thanh toán đang được phát triển");
    },
    onError: (error) => {
      toast.error(error.message || "Có lỗi xảy ra");
    },
  });

  const handleUnlockContact = (targetUserId: string, requestedAmount: number) => {
    const calculatedFee = Math.round(requestedAmount * 0.005);
    const fee = Math.max(calculatedFee, 50000);
    
    if (confirm(`Phí mở khóa: ${fee.toLocaleString("vi-VN")} VNĐ (0.5% số tiền vay, tối thiểu 50.000 VNĐ). Bạn có muốn tiếp tục?`)) {
      createPaymentMutation.mutate({
        targetUserId,
        type: "view_contact",
      });
    }
  };

  if (authLoading) {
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

  if (!investorProfile) {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white border-b">
          <div className="container mx-auto px-4 py-4">
            <Link href="/dashboard">
              <div className="flex items-center gap-3 cursor-pointer">
                <img src={CONTACT_INFO.logo} alt="Dòng Vốn" className="h-10 w-10 object-contain" />
                <h1 className="text-2xl font-bold text-primary">Dòng Vốn</h1>
              </div>
            </Link>
          </div>
        </header>
        <div className="container mx-auto px-4 py-8">
          <Card>
            <CardHeader>
              <CardTitle>Chưa có hồ sơ nhà đầu tư</CardTitle>
              <CardDescription>Bạn cần tạo hồ sơ nhà đầu tư trước khi tìm kiếm</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/investor/create">
                <Button>Tạo hồ sơ nhà đầu tư</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <Link href="/dashboard">
            <div className="flex items-center gap-3 cursor-pointer">
              <img src={CONTACT_INFO.logo} alt="Dòng Vốn" className="h-10 w-10 object-contain" />
              <h1 className="text-2xl font-bold text-primary">Dòng Vốn</h1>
            </div>
          </Link>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <h2 className="text-3xl font-bold mb-8">Tìm kiếm người vay</h2>

        {/* Search Filters */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Bộ lọc tìm kiếm</CardTitle>
            <CardDescription>Tùy chỉnh tiêu chí tìm kiếm người vay phù hợp</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="minAmount">Số tiền tối thiểu (VNĐ)</Label>
                <Input
                  id="minAmount"
                  type="number"
                  value={searchParams.minAmount}
                  onChange={(e) => setSearchParams({ ...searchParams, minAmount: e.target.value })}
                  placeholder="0"
                  min="0"
                  step="1000000"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="maxAmount">Số tiền tối đa (VNĐ)</Label>
                <Input
                  id="maxAmount"
                  type="number"
                  value={searchParams.maxAmount}
                  onChange={(e) => setSearchParams({ ...searchParams, maxAmount: e.target.value })}
                  placeholder={investorProfile.maxLoanAmount.toString()}
                  min="0"
                  step="1000000"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="radiusKm">Bán kính tìm kiếm (km)</Label>
                <Input
                  id="radiusKm"
                  type="number"
                  value={searchParams.radiusKm}
                  onChange={(e) => setSearchParams({ ...searchParams, radiusKm: e.target.value })}
                  placeholder="10"
                  min="1"
                  max="100"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Search Results */}
        <div className="space-y-4">
          <h3 className="text-xl font-semibold">
            Kết quả tìm kiếm {borrowers && `(${borrowers.length})`}
          </h3>

          {searchLoading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          )}

          {!searchLoading && borrowers && borrowers.length === 0 && (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                Không tìm thấy người vay phù hợp với tiêu chí tìm kiếm
              </CardContent>
            </Card>
          )}

          {!searchLoading &&
            borrowers &&
            borrowers.map((borrower) => (
              <Card key={borrower.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="flex items-center gap-2">
                        <Building2 className="h-5 w-5 text-blue-600" />
                        {borrower.fullName}
                      </CardTitle>
                      <CardDescription className="flex items-center gap-2 mt-2">
                        <MapPin className="h-4 w-4" />
                        {borrower.address}
                        {borrower.distance && (
                          <span className="text-blue-600 font-medium">
                            ({borrower.distance.toFixed(1)} km)
                          </span>
                        )}
                      </CardDescription>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-blue-600">
                        {borrower.requestedAmount.toLocaleString("vi-VN")} VNĐ
                      </p>
                      <p className="text-sm text-muted-foreground">Số tiền cần vay</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm font-medium mb-1">Mô tả:</p>
                    <p className="text-sm text-muted-foreground">
                      {borrower.description || "Chưa có mô tả"}
                    </p>
                  </div>

                  {borrower.collateralPhotos && borrower.collateralPhotos.length > 0 && (
                    <div>
                      <p className="text-sm font-medium mb-2">Hình ảnh tài sản thế chấp:</p>
                      <div className="grid grid-cols-3 gap-2">
                        {borrower.collateralPhotos.slice(0, 3).map((photo: string, idx: number) => (
                          <img
                            key={idx}
                            src={photo}
                            alt={`Tài sản ${idx + 1}`}
                            className="w-full h-24 object-cover rounded border"
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-4 border-t">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Lock className="h-4 w-4" />
                      {borrower.hasAccess ? (
                        <span className="text-green-600 font-medium">
                          Số điện thoại: {borrower.phone}
                        </span>
                      ) : (
                        <span>Số điện thoại: {borrower.phone}</span>
                      )}
                    </div>

                    {!borrower.hasAccess && (
                      <Button
                        onClick={() => handleUnlockContact(borrower.userId, borrower.requestedAmount)}
                        disabled={createPaymentMutation.isPending}
                        size="sm"
                      >
                        {createPaymentMutation.isPending && (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        )}
                        Mở khóa ({Math.max(Math.round(borrower.requestedAmount * 0.005), 50000).toLocaleString("vi-VN")} VNĐ)
                      </Button>
                    )}

                    {borrower.hasAccess && (
                      <Button variant="outline" size="sm">
                        Liên hệ ngay
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
        </div>
      </div>
    </div>
  );
}

