import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_LOGO, APP_TITLE, getLoginUrl } from "@/const";
import { CONTACT_INFO } from "@/lib/contact";
import { ArrowRight, Building2, HandCoins, MapPin, Shield } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const { user, isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={CONTACT_INFO.logo} alt={APP_TITLE} className="h-10 w-10 object-contain" />
            <h1 className="text-2xl font-bold text-primary">{APP_TITLE}</h1>
          </div>
          <nav className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <Link href="/dashboard">
                  <Button variant="ghost">Bảng điều khiển</Button>
                </Link>
                <span className="text-sm text-muted-foreground">{user?.name}</span>
              </>
            ) : (
              <>
                <Link href="/about">
                  <Button variant="ghost">Giới thiệu</Button>
                </Link>
                <a href={getLoginUrl()}>
                  <Button>Đăng nhập</Button>
                </a>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-50 via-white to-green-50 py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-5xl font-bold mb-6 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Kết nối Người Vay & Nhà Đầu Tư
            </h2>
            <p className="text-xl text-muted-foreground mb-8">
              Nền tảng marketplace minh bạch, an toàn giúp bạn tìm kiếm nguồn vốn hoặc cơ hội đầu
              tư dựa trên vị trí địa lý và tài sản thế chấp
            </p>
            <div className="flex gap-4 justify-center">
              {isAuthenticated ? (
                <Link href="/dashboard">
                  <Button size="lg" className="gap-2">
                    Vào bảng điều khiển <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              ) : (
                <>
                  <a href={getLoginUrl()}>
                    <Button size="lg" className="gap-2">
                      Bắt đầu ngay <ArrowRight className="h-4 w-4" />
                    </Button>
                  </a>
                  <Link href="/about">
                    <Button size="lg" variant="outline">
                      Tìm hiểu thêm
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <h3 className="text-3xl font-bold text-center mb-12">Tính năng nổi bật</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader>
                <MapPin className="h-10 w-10 text-blue-600 mb-2" />
                <CardTitle>Tìm kiếm theo vị trí</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Tìm người vay hoặc nhà đầu tư gần bạn với bán kính tùy chỉnh từ 5-50km
                </CardDescription>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Shield className="h-10 w-10 text-green-600 mb-2" />
                <CardTitle>Bảo mật thông tin</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Thông tin liên hệ được bảo vệ, chỉ hiển thị sau khi thanh toán và xác minh
                </CardDescription>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Building2 className="h-10 w-10 text-purple-600 mb-2" />
                <CardTitle>Tài sản thế chấp</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Đăng ký hồ sơ vay với hình ảnh và mô tả tài sản thế chấp rõ ràng
                </CardDescription>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <HandCoins className="h-10 w-10 text-orange-600 mb-2" />
                <CardTitle>Thanh toán linh hoạt</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Phí mở khóa: 0,5% số tiền vay (tối thiểu 50.000 VNĐ). Gói tuần: 200k, tháng: 500k
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <h3 className="text-3xl font-bold text-center mb-12">Cách thức hoạt động</h3>
          <div className="max-w-4xl mx-auto">
            <div className="grid md:grid-cols-2 gap-8">
              {/* For Borrowers */}
              <div className="space-y-4">
                <h4 className="text-2xl font-semibold text-blue-600">Dành cho Người vay</h4>
                <ol className="space-y-3 list-decimal list-inside">
                  <li className="text-muted-foreground">
                    Đăng ký tài khoản và tạo hồ sơ người vay
                  </li>
                  <li className="text-muted-foreground">
                    Điền thông tin: số tiền cần vay, tài sản thế chấp, vị trí
                  </li>
                  <li className="text-muted-foreground">
                    Upload hình ảnh tài sản và chứng từ KYC
                  </li>
                  <li className="text-muted-foreground">
                    Chờ duyệt và nhận kết nối từ nhà đầu tư
                  </li>
                  <li className="text-muted-foreground">
                    Thanh toán phí mở khóa để xem thông tin nhà đầu tư (0,5% số tiền vay, tối thiểu 50k)
                  </li>
                </ol>
              </div>

              {/* For Investors */}
              <div className="space-y-4">
                <h4 className="text-2xl font-semibold text-purple-600">Dành cho Nhà đầu tư</h4>
                <ol className="space-y-3 list-decimal list-inside">
                  <li className="text-muted-foreground">
                    Đăng ký tài khoản và tạo hồ sơ nhà đầu tư
                  </li>
                  <li className="text-muted-foreground">
                    Thiết lập hạn mức cho vay và vùng ưu tiên
                  </li>
                  <li className="text-muted-foreground">
                    Tìm kiếm người vay theo khoảng cách và số tiền
                  </li>
                  <li className="text-muted-foreground">
                    Xem thông tin tài sản thế chấp và đánh giá
                  </li>
                  <li className="text-muted-foreground">
                    Thanh toán phí mở khóa: 0,5% số tiền vay của người vay (tối thiểu 50k)
                  </li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-500 to-green-500 text-white">
        <div className="container mx-auto px-4 text-center">
          <h3 className="text-4xl font-bold mb-6">Sẵn sàng bắt đầu?</h3>
          <p className="text-xl mb-8 text-white/90">
            Tham gia ngay hôm nay để kết nối với hàng ngàn người vay và nhà đầu tư
          </p>
          {isAuthenticated ? (
            <Link href="/dashboard">
              <Button size="lg" variant="secondary" className="gap-2">
                Vào bảng điều khiển <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          ) : (
            <a href={getLoginUrl()}>
              <Button size="lg" variant="secondary" className="gap-2">
                Đăng ký miễn phí <ArrowRight className="h-4 w-4" />
              </Button>
            </a>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <h5 className="font-semibold text-white mb-4">{APP_TITLE}</h5>
              <p className="text-sm">
                Nền tảng kết nối người vay và nhà đầu tư an toàn, minh bạch và hiệu quả
              </p>
            </div>
            <div>
              <h5 className="font-semibold text-white mb-4">Liên kết</h5>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/" className="hover:text-white">
                    Giới thiệu
                  </Link>
                </li>
                <li>
                  <Link href="/faq" className="hover:text-white">
                    Câu hỏi thường gặp
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard" className="hover:text-white">
                    Điều khoản sử dụng
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard" className="hover:text-white">
                    Chính sách bảo mật
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h5 className="font-semibold text-white mb-4">Liên hệ</h5>
              <p className="text-sm mb-2">
                <a href={CONTACT_INFO.phoneLink} className="hover:text-white">
                  Hotline: {CONTACT_INFO.phone}
                </a>
              </p>
              <p className="text-sm mb-2">
                <a href={CONTACT_INFO.emailLink} className="hover:text-white">
                  Email: {CONTACT_INFO.email}
                </a>
              </p>
              <p className="text-sm">{CONTACT_INFO.address}</p>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm">
            <p>&copy; 2025 {APP_TITLE}. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

