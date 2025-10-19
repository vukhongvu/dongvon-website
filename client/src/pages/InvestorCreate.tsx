import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { CONTACT_INFO } from "@/lib/contact";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";

export default function InvestorCreate() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    address: "",
    maxLoanAmount: "",
    preferredRadiusKm: "10",
  });

  const createMutation = trpc.investor.createProfile.useMutation({
    onSuccess: () => {
      toast.success("Tạo hồ sơ nhà đầu tư thành công!");
      setLocation("/dashboard");
    },
    onError: (error) => {
      toast.error(error.message || "Có lỗi xảy ra khi tạo hồ sơ");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.fullName || !formData.phone || !formData.address || !formData.maxLoanAmount) {
      toast.error("Vui lòng điền đầy đủ thông tin bắt buộc");
      return;
    }

    createMutation.mutate({
      fullName: formData.fullName,
      phone: formData.phone,
      address: formData.address,
      maxLoanAmount: Number(formData.maxLoanAmount),
      preferredRadiusKm: Number(formData.preferredRadiusKm),
    });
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
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Tạo hồ sơ nhà đầu tư</CardTitle>
              <CardDescription>
                Điền thông tin để bắt đầu tìm kiếm cơ hội đầu tư
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="fullName">
                    Họ và tên <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="fullName"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="Nguyễn Văn A"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">
                    Số điện thoại <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="0912345678"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">
                    Địa chỉ <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="address"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="123 Đường ABC, Quận XYZ, TP.HCM"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="maxLoanAmount">
                    Hạn mức cho vay tối đa (VNĐ) <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="maxLoanAmount"
                    type="number"
                    value={formData.maxLoanAmount}
                    onChange={(e) => setFormData({ ...formData, maxLoanAmount: e.target.value })}
                    placeholder="100000000"
                    min="0"
                    step="1000000"
                    required
                  />
                  <p className="text-sm text-muted-foreground">
                    Ví dụ: 100.000.000 VNĐ (100 triệu)
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="preferredRadiusKm">
                    Bán kính tìm kiếm ưu tiên (km) <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="preferredRadiusKm"
                    type="number"
                    value={formData.preferredRadiusKm}
                    onChange={(e) =>
                      setFormData({ ...formData, preferredRadiusKm: e.target.value })
                    }
                    placeholder="10"
                    min="1"
                    max="100"
                    required
                  />
                  <p className="text-sm text-muted-foreground">
                    Khoảng cách tìm kiếm người vay gần bạn (từ 1-100 km)
                  </p>
                </div>

                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <p className="text-sm text-purple-800">
                    <strong>Lưu ý:</strong> Sau khi tạo hồ sơ, bạn có thể bắt đầu tìm kiếm người
                    vay phù hợp với hạn mức và vùng địa lý của mình.
                  </p>
                </div>

                <div className="flex gap-4">
                  <Button type="submit" disabled={createMutation.isPending} className="flex-1">
                    {createMutation.isPending && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    Tạo hồ sơ
                  </Button>
                  <Link href="/dashboard">
                    <Button type="button" variant="outline">
                      Hủy
                    </Button>
                  </Link>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

