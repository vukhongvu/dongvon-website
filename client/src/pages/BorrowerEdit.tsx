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
import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";

export default function BorrowerEdit() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();

  const { data: profile, isLoading: profileLoading } = trpc.borrower.getMyProfile.useQuery(
    undefined,
    {
      enabled: isAuthenticated,
    }
  );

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

  useEffect(() => {
    if (profile) {
      setFormData({
        fullName: profile.fullName,
        phone: profile.phone,
        address: profile.address,
        latitude: profile.latitude ? parseFloat(profile.latitude) : undefined,
        longitude: profile.longitude ? parseFloat(profile.longitude) : undefined,
        requestedAmount: profile.requestedAmount.toString(),
        description: profile.description || "",
        collateralPhotos: profile.collateralPhotos || [],
      });
    }
  }, [profile]);

  const updateMutation = trpc.borrower.updateProfile.useMutation({
    onSuccess: () => {
      toast.success("Cập nhật hồ sơ thành công!");
      setLocation("/dashboard");
    },
    onError: (error) => {
      toast.error(error.message || "Có lỗi xảy ra khi cập nhật hồ sơ");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    updateMutation.mutate({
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

  if (authLoading || profileLoading) {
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

  if (!profile) {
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
              <CardTitle>Chưa có hồ sơ</CardTitle>
              <CardDescription>Bạn chưa tạo hồ sơ người vay</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/borrower/create">
                <Button>Tạo hồ sơ mới</Button>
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
        <div className="max-w-3xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Chỉnh sửa hồ sơ người vay</CardTitle>
              <CardDescription>Cập nhật thông tin hồ sơ yêu cầu vay vốn của bạn</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Họ và tên</Label>
                  <Input
                    id="fullName"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="Nguyễn Văn A"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Số điện thoại</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="0912345678"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Địa chỉ</Label>
                  <Input
                    id="address"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="123 Đường ABC, Quận XYZ, TP.HCM"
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
                </div>

                <div className="space-y-2">
                  <Label htmlFor="requestedAmount">Số tiền cần vay (VNĐ)</Label>
                  <Input
                    id="requestedAmount"
                    type="number"
                    value={formData.requestedAmount}
                    onChange={(e) => setFormData({ ...formData, requestedAmount: e.target.value })}
                    placeholder="50000000"
                    min="0"
                    step="1000000"
                  />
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
                </div>

                <div className="flex gap-4">
                  <Button type="submit" disabled={updateMutation.isPending} className="flex-1">
                    {updateMutation.isPending && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    Lưu thay đổi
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

