import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ImageUpload } from "@/components/ImageUpload";
import { MapPicker } from "@/components/MapPicker";
import { CONTACT_INFO } from "@/lib/contact";
import { trpc } from "@/lib/trpc";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";

export default function BorrowerCreate() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    address: "",
    latitude: undefined as number | undefined,
    longitude: undefined as number | undefined,
    requestedAmount: "",
    description: "",
    collateralPhotos: [] as string[],
  });

  const createMutation = trpc.borrower.createProfile.useMutation({
    onSuccess: () => {
      toast.success("Tạo hồ sơ người vay thành công!");
      setLocation("/dashboard");
    },
    onError: (error) => {
      toast.error(error.message || "Có lỗi xảy ra khi tạo hồ sơ");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.fullName || !formData.phone || !formData.address || !formData.requestedAmount) {
      toast.error("Vui lòng điền đầy đủ thông tin bắt buộc");
      return;
    }

    createMutation.mutate({
      fullName: formData.fullName,
      phone: formData.phone,
      address: formData.address,
      latitude: formData.latitude,
      longitude: formData.longitude,
      requestedAmount: Number(formData.requestedAmount),
      description: formData.description || undefined,
      collateralPhotos: formData.collateralPhotos.length > 0 ? formData.collateralPhotos : undefined,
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
        <div className="max-w-3xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Tạo hồ sơ người vay</CardTitle>
              <CardDescription>
                Điền thông tin để tạo hồ sơ yêu cầu vay vốn của bạn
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
                  <MapPicker
                    latitude={formData.latitude}
                    longitude={formData.longitude}
                    address={formData.address}
                    onLocationChange={(lat, lng) => {
                      setFormData({ ...formData, latitude: lat, longitude: lng });
                    }}
                  />
                  <p className="text-sm text-muted-foreground">
                    Chọn vị trí chính xác giúp nhà đầu tư tìm thấy bạn dễ dàng hơn
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="requestedAmount">
                    Số tiền cần vay (VNĐ) <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="requestedAmount"
                    type="number"
                    value={formData.requestedAmount}
                    onChange={(e) => setFormData({ ...formData, requestedAmount: e.target.value })}
                    placeholder="50000000"
                    min="0"
                    step="1000000"
                    required
                  />
                  <p className="text-sm text-muted-foreground">
                    Ví dụ: 50.000.000 VNĐ (50 triệu)
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Mô tả nhu cầu vay</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Mô tả mục đích vay, tài sản thế chấp, thời gian trả nợ dự kiến..."
                    rows={5}
                  />
                </div>

                <div className="space-y-2">
                  <ImageUpload
                    label="Hình ảnh tài sản thế chấp"
                    value={formData.collateralPhotos}
                    onChange={(urls) => setFormData({ ...formData, collateralPhotos: urls })}
                    maxFiles={5}
                  />
                  <p className="text-sm text-muted-foreground">
                    Upload hình ảnh tài sản thế chấp để tăng độ tin cậy với nhà đầu tư
                  </p>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-800">
                    <strong>Lưu ý:</strong> Hồ sơ của bạn sẽ được gửi đến admin để xét duyệt. Vui lòng cung cấp thông tin chính xác và đầy đủ.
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

