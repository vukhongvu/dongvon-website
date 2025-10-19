import { CONTACT_INFO } from "@/lib/contact";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Link } from "wouter";

export default function FAQ() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <Link href="/">
            <div className="flex items-center gap-3 cursor-pointer">
              <img src={CONTACT_INFO.logo} alt="Dòng Vốn" className="h-10 w-10 object-contain" />
              <h1 className="text-2xl font-bold text-primary">Dòng Vốn</h1>
            </div>
          </Link>
        </div>
      </header>

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl font-bold mb-2">Câu hỏi thường gặp</h1>
          <p className="text-muted-foreground mb-8">
            Tìm hiểu thêm về cách hoạt động của Dòng Vốn
          </p>

          <Accordion type="single" collapsible className="space-y-4">
            <AccordionItem value="fee-calculation" className="bg-white rounded-lg px-6">
              <AccordionTrigger className="text-lg font-semibold">
                Phí mở khóa thông tin liên hệ được tính như thế nào?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground space-y-3">
                <p>
                  Phí mở khóa được tính theo công thức: <strong>0,5% số tiền vay</strong>, với mức
                  tối thiểu là <strong>50.000 VNĐ</strong>.
                </p>
                <p className="font-semibold">Ví dụ cụ thể:</p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>Người vay cần 10 triệu → Phí = 50.000 VNĐ (áp dụng mức tối thiểu)</li>
                  <li>Người vay cần 20 triệu → Phí = 100.000 VNĐ</li>
                  <li>Người vay cần 50 triệu → Phí = 250.000 VNĐ</li>
                  <li>Người vay cần 100 triệu → Phí = 500.000 VNĐ</li>
                  <li>Người vay cần 200 triệu → Phí = 1.000.000 VNĐ</li>
                </ul>
                <p className="text-sm italic">
                  Phí này được hiển thị rõ ràng trên nút "Mở khóa" trước khi bạn thanh toán.
                </p>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="payment-packages" className="bg-white rounded-lg px-6">
              <AccordionTrigger className="text-lg font-semibold">
                Có những gói thanh toán nào?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground space-y-3">
                <p>Dòng Vốn cung cấp 3 loại gói thanh toán:</p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>
                    <strong>Theo lần:</strong> 0,5% số tiền vay (tối thiểu 50.000 VNĐ) - Chỉ mở
                    khóa 1 người vay/nhà đầu tư
                  </li>
                  <li>
                    <strong>Gói tuần:</strong> 200.000 VNĐ - Mở khóa không giới hạn trong 7 ngày
                  </li>
                  <li>
                    <strong>Gói tháng:</strong> 500.000 VNĐ - Mở khóa không giới hạn trong 30 ngày
                  </li>
                </ul>
                <p className="text-sm italic">
                  Gói tuần và tháng phù hợp với nhà đầu tư muốn tìm kiếm nhiều cơ hội.
                </p>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="why-fee" className="bg-white rounded-lg px-6">
              <AccordionTrigger className="text-lg font-semibold">
                Tại sao phải trả phí để xem thông tin liên hệ?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground space-y-3">
                <p>Cơ chế phí giúp:</p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>
                    <strong>Bảo vệ thông tin cá nhân:</strong> Tránh spam và lạm dụng thông tin
                  </li>
                  <li>
                    <strong>Đảm bảo chất lượng:</strong> Chỉ những người thực sự quan tâm mới liên
                    hệ
                  </li>
                  <li>
                    <strong>Công bằng:</strong> Phí tính theo tỷ lệ % phù hợp với quy mô giao dịch
                  </li>
                  <li>
                    <strong>Duy trì nền tảng:</strong> Chi phí vận hành và phát triển hệ thống
                  </li>
                </ul>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="how-to-pay" className="bg-white rounded-lg px-6">
              <AccordionTrigger className="text-lg font-semibold">
                Thanh toán như thế nào?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground space-y-3">
                <p>Dòng Vốn hỗ trợ nhiều phương thức thanh toán:</p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>Ví điện tử: MoMo, ZaloPay</li>
                  <li>Thẻ ATM/Ngân hàng: VNPay</li>
                  <li>Chuyển khoản ngân hàng</li>
                </ul>
                <p className="text-sm italic">
                  Sau khi thanh toán thành công, thông tin liên hệ sẽ được mở khóa ngay lập tức.
                </p>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="refund" className="bg-white rounded-lg px-6">
              <AccordionTrigger className="text-lg font-semibold">
                Có được hoàn tiền không?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground space-y-3">
                <p>
                  Phí mở khóa <strong>không được hoàn lại</strong> sau khi bạn đã xem được thông tin
                  liên hệ.
                </p>
                <p>Tuy nhiên, bạn được hoàn tiền 100% trong các trường hợp:</p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>Lỗi hệ thống khiến không thể xem thông tin</li>
                  <li>Thông tin liên hệ không chính xác/không tồn tại</li>
                  <li>Hồ sơ bị xóa ngay sau khi bạn thanh toán</li>
                </ul>
                <p className="text-sm italic">
                  Vui lòng liên hệ {CONTACT_INFO.email} để được hỗ trợ hoàn tiền.
                </p>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="security" className="bg-white rounded-lg px-6">
              <AccordionTrigger className="text-lg font-semibold">
                Thông tin của tôi có được bảo mật không?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground space-y-3">
                <p>Dòng Vốn cam kết bảo mật thông tin người dùng:</p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>Số điện thoại được che giấu cho đến khi có thanh toán</li>
                  <li>Dữ liệu được mã hóa và lưu trữ an toàn</li>
                  <li>Không chia sẻ thông tin cho bên thứ ba</li>
                  <li>Audit logs ghi lại mọi truy cập thông tin nhạy cảm</li>
                </ul>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="approval" className="bg-white rounded-lg px-6">
              <AccordionTrigger className="text-lg font-semibold">
                Hồ sơ của tôi mất bao lâu để được duyệt?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground space-y-3">
                <p>
                  Thời gian duyệt hồ sơ thường từ <strong>1-3 ngày làm việc</strong>, tùy thuộc vào:
                </p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>Độ đầy đủ của thông tin</li>
                  <li>Chất lượng hình ảnh tài sản thế chấp</li>
                  <li>Xác minh danh tính (KYC)</li>
                </ul>
                <p className="text-sm italic">
                  Bạn sẽ nhận được thông báo qua email khi hồ sơ được duyệt hoặc cần bổ sung.
                </p>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="contact" className="bg-white rounded-lg px-6">
              <AccordionTrigger className="text-lg font-semibold">
                Làm sao để liên hệ hỗ trợ?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground space-y-3">
                <p>Bạn có thể liên hệ với chúng tôi qua:</p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>
                    <strong>Hotline:</strong>{" "}
                    <a href={CONTACT_INFO.phoneLink} className="text-primary hover:underline">
                      {CONTACT_INFO.phone}
                    </a>
                  </li>
                  <li>
                    <strong>Email:</strong>{" "}
                    <a href={CONTACT_INFO.emailLink} className="text-primary hover:underline">
                      {CONTACT_INFO.email}
                    </a>
                  </li>
                  <li>
                    <strong>Địa chỉ:</strong> {CONTACT_INFO.address}
                  </li>
                </ul>
                <p className="text-sm italic">
                  Thời gian hỗ trợ: 8:00 - 20:00 hàng ngày (kể cả cuối tuần)
                </p>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          <div className="mt-12 p-6 bg-blue-50 rounded-lg border border-blue-200">
            <h3 className="font-semibold text-lg mb-2">Vẫn còn thắc mắc?</h3>
            <p className="text-muted-foreground mb-4">
              Liên hệ với chúng tôi qua hotline{" "}
              <a href={CONTACT_INFO.phoneLink} className="text-primary font-semibold">
                {CONTACT_INFO.phone}
              </a>{" "}
              hoặc email{" "}
              <a href={CONTACT_INFO.emailLink} className="text-primary font-semibold">
                {CONTACT_INFO.email}
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

